#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <addons/RTDBHelper.h>
#include <TinyGPSPlus.h>
#include <HardwareSerial.h>
#include <esp_system.h>
#include <Preferences.h>

// ─────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────
// Copy secrets.example.h to secrets.h and put your credentials there.
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define NO_SECRETS_FILE
#define WIFI_SSID      "WIFI SSID"
#define WIFI_PASSWORD  "WIFI PASSWORD"
#define API_KEY        "FIREBASE API_KEY"
#define DATABASE_URL   "FIREBASE DATABASE_URL"
#endif

#define FIRMWARE_VERSION "1.2.0"

// Defaults. Override these in secrets.h for each collar.
#ifndef COW_ID
#define COW_ID   "cow001"
#endif
static_assert(sizeof(COW_ID) > 1, "COW_ID must not be empty");
#ifndef COW_NAME
#define COW_NAME "Bella"
#endif
#ifndef COW_TAG
#define COW_TAG  "#001"
#endif

// ─────────────────────────────────────────
// PINS
// ─────────────────────────────────────────
#define GPS_RX_PIN  26
#define GPS_TX_PIN  27
#define BUZZER_PIN  25
#define MOTOR_PIN   32
#define BUZZER_ACTIVE_LOW 0   // set to 1 if the buzzer sounds when it should be silent
#define GPS_BAUD    9600

// Battery through a divider of two equal resistors (e.g. 100k + 100k).
// Uncomment once the divider is fitted. Use an ADC1 pin (GPIO32-39).
// #define BATTERY_PIN 34

// ─────────────────────────────────────────
// TIMINGS
// ─────────────────────────────────────────
#define GPS_PUSH_MS      3000
#define FENCE_CHECK_MS   1000
#define SETTINGS_LOAD_MS 10000
#define FENCE_REFRESH_MS 60000
#define WIFI_RETRY_MS    30000
#define SIGNUP_RETRY_MS  30000
#define FB_TIMEOUT_MS    5000
#define MAX_BEEP_GAP_S   60
#define GPS_STALE_MS     5000
#define MOTOR_ON_MS      5000
#define MOTOR_OFF_MS     5000
#define NEAR_HYSTERESIS_M 2.0   // extra distance before "near" clears
#define BREACH_CONFIRM   3      // readings outside before alerting
#define GPS_MIN_SATS     4
#define GPS_MAX_HDOP     5.0

// Speed thresholds for the activity label (km/h)
#define RUNNING_KMPH     3.0
#define MOVING_KMPH      0.5

// ─────────────────────────────────────────
// FIREBASE
// ─────────────────────────────────────────
FirebaseData   fbData;
FirebaseAuth   fbAuth;
FirebaseConfig fbConfig;

// ─────────────────────────────────────────
// GPS
// ─────────────────────────────────────────
TinyGPSPlus    gps;
HardwareSerial gpsSerial(2);

// ─────────────────────────────────────────
// STATE
// ─────────────────────────────────────────
unsigned long lastGPSPush      = 0;
unsigned long lastFenceCheck   = 0;
unsigned long lastSettingsLoad = 0;
unsigned long lastFenceLoad    = 0;
unsigned long lastWiFiRetry    = 0;
unsigned long lastSignUp       = 0;
unsigned long beepTimer        = 0;
unsigned long motorTimer       = 0;

bool   firebaseReady = false;
bool   signedUp      = false;
bool   cowOutside    = false;
bool   cowNear       = false;
bool   beepPhase     = false;
bool   motorPhase    = false;
bool   gpsFixed      = false;
int    outsideCount  = 0;
double lastLat       = 0;
double lastLng       = 0;
String lastStatus    = "";
String lastZoneKey   = "";

unsigned long beepOnMs  = 500;
unsigned long beepOffMs = 3000;
double        nearMeters = 5.0;

// ─────────────────────────────────────────
// FIREBASE PATHS
// ─────────────────────────────────────────
String cowPath      = "/cows/" + String(COW_ID);
String settingsPath = "/settings";
String zonesPath    = "/zones";

// ─────────────────────────────────────────
// POLYGON FENCE
// ─────────────────────────────────────────
#define MAX_FENCE_POINTS 20
double fenceLat[MAX_FENCE_POINTS];
double fenceLng[MAX_FENCE_POINTS];
int    fencePointCount = 0;
bool   fenceLoaded     = false;
Preferences prefs;

// ─────────────────────────────────────────
// FORWARD DECLARATIONS
// ─────────────────────────────────────────
void writeBuzzer(bool on);
void stopAll();
void connectWiFi();
void signUpFirebase();
void loadSettings();
void loadFence();
void saveFence();
void restoreFence();
void unloadFence();
void initCow();
int  batteryPercent();
void feedGPS();
void checkFence();
void runAlerts();
void pushGPS();
void runBeepPattern();
void runMotorPattern();
void setCowNear();
void setCowBreached();
void setCowSafe();

// ─────────────────────────────────────────
// FIREBASE TOKEN CALLBACK
// ─────────────────────────────────────────
void tokenCB(TokenInfo info) {
  if (info.status == token_status_ready) {
    firebaseReady = true;
    Serial.println("\n[FB] Ready");
  } else if (info.status == token_status_error) {
    Serial.printf("\n[FB] Token error: %s\n", info.error.message.c_str());
  }
}

// ─────────────────────────────────────────
// SETUP
// ─────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n============================");
  Serial.println("  VirtualFence " FIRMWARE_VERSION);
  Serial.println("  " COW_ID " / " COW_NAME " / " COW_TAG);
  Serial.println("============================");

#ifdef NO_SECRETS_FILE
  Serial.println("[SYS] secrets.h not found — using placeholder credentials");
#endif

  esp_reset_reason_t reason = esp_reset_reason();
  Serial.printf("[SYS] Reset reason: %d%s\n", (int)reason,
                reason == ESP_RST_BROWNOUT ? " (brownout — check the power supply)" : "");

  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(MOTOR_PIN,  OUTPUT);
  stopAll();

  // Self-test: one short beep, then one short vibration
  writeBuzzer(true);
  delay(150);
  writeBuzzer(false);
  digitalWrite(MOTOR_PIN, HIGH);
  delay(300);
  digitalWrite(MOTOR_PIN, LOW);

  gpsSerial.setRxBufferSize(1024);  // must be set before begin()
  gpsSerial.begin(GPS_BAUD, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  Serial.println("[GPS] UART2 started");

  restoreFence();
  connectWiFi();

  fbConfig.api_key               = API_KEY;
  fbConfig.database_url          = DATABASE_URL;
  fbConfig.token_status_callback = tokenCB;
  fbConfig.timeout.socketConnection = FB_TIMEOUT_MS;
  fbConfig.timeout.serverResponse   = FB_TIMEOUT_MS;
  Firebase.begin(&fbConfig, &fbAuth);
  Firebase.reconnectWiFi(true);
  signUpFirebase();

  unsigned long t = millis();
  while (WiFi.status() == WL_CONNECTED && !firebaseReady && millis() - t < 10000) {
    delay(300); Serial.print(".");
  }
  Serial.println();

  if (firebaseReady) {
    loadSettings();
    loadFence();
    initCow();
  }
  Serial.println("[READY]\n");
}

// ─────────────────────────────────────────
// LOOP
// ─────────────────────────────────────────
void loop() {
  runAlerts();

  if (!signedUp && WiFi.status() == WL_CONNECTED &&
      millis() - lastSignUp >= SIGNUP_RETRY_MS) {
    signUpFirebase();
  }

  if (!firebaseReady && Firebase.ready()) {
    firebaseReady = true;
    loadSettings();
    loadFence();
    initCow();
  }

  if (WiFi.status() == WL_CONNECTED &&
      millis() - lastSettingsLoad > SETTINGS_LOAD_MS) {
    lastSettingsLoad = millis();
    loadSettings();
    loadFence();
  }

  if (millis() - lastGPSPush >= GPS_PUSH_MS) {
    lastGPSPush = millis();
    pushGPS();
  }

  if (WiFi.status() != WL_CONNECTED &&
      millis() - lastWiFiRetry >= WIFI_RETRY_MS) {
    lastWiFiRetry = millis();
    Serial.println("[WiFi] Lost — reconnecting");
    WiFi.reconnect();
  }
}

// ─────────────────────────────────────────
// POINT-IN-POLYGON — Ray casting algorithm
// Returns true if (lat,lng) is INSIDE polygon
// ─────────────────────────────────────────
bool isInsideFence(double lat, double lng) {
  if (fencePointCount < 3) return true;

  bool inside = false;
  int  j      = fencePointCount - 1;

  for (int i = 0; i < fencePointCount; i++) {
    if (((fenceLat[i] > lat) != (fenceLat[j] > lat)) &&
        (lng < (fenceLng[j] - fenceLng[i]) *
               (lat - fenceLat[i]) /
               (fenceLat[j] - fenceLat[i]) + fenceLng[i])) {
      inside = !inside;
    }
    j = i;
  }
  return inside;
}

// ─────────────────────────────────────────
// DISTANCE TO FENCE — metres to the nearest edge
// Flat-earth approximation, accurate at farm scale
// ─────────────────────────────────────────
double distanceToFence(double lat, double lng) {
  const double M_PER_DEG = 111320.0;
  double lngScale = M_PER_DEG * cos(radians(lat));
  double best     = 1e9;

  for (int i = 0, j = fencePointCount - 1; i < fencePointCount; j = i++) {
    // Edge end points relative to the cow, in metres
    double ax = (fenceLng[j] - lng) * lngScale;
    double ay = (fenceLat[j] - lat) * M_PER_DEG;
    double bx = (fenceLng[i] - lng) * lngScale;
    double by = (fenceLat[i] - lat) * M_PER_DEG;
    double dx = bx - ax, dy = by - ay;
    double len2 = dx * dx + dy * dy;

    // Closest point on the edge to the cow
    double t = len2 > 0 ? -(ax * dx + ay * dy) / len2 : 0;
    t = constrain(t, 0.0, 1.0);
    double d = hypot(ax + t * dx, ay + t * dy);
    if (d < best) best = d;
  }
  return best;
}

// ─────────────────────────────────────────
// SAVED FENCE (flash)
// ─────────────────────────────────────────
void saveFence() {
  prefs.begin("fence", false);
  prefs.putBytes("lat", fenceLat, sizeof(fenceLat));
  prefs.putBytes("lng", fenceLng, sizeof(fenceLng));
  prefs.putInt("count", fencePointCount);
  prefs.end();
  Serial.println("[Fence] Saved to flash");
}

void restoreFence() {
  prefs.begin("fence", false);
  int count = prefs.getInt("count", 0);
  if (count >= 3 && count <= MAX_FENCE_POINTS &&
      prefs.getBytes("lat", fenceLat, sizeof(fenceLat)) == sizeof(fenceLat) &&
      prefs.getBytes("lng", fenceLng, sizeof(fenceLng)) == sizeof(fenceLng)) {
    fencePointCount = count;
    fenceLoaded     = true;
    Serial.printf("[Fence] Restored %d points from flash\n", count);
  }
  prefs.end();
}

void unloadFence() {
  if (!fenceLoaded) return;
  fenceLoaded = false;
  prefs.begin("fence", false);
  prefs.clear();
  prefs.end();
}

// ─────────────────────────────────────────
// LOAD FENCE
// ─────────────────────────────────────────
void loadFence() {
  if (!firebaseReady) return;

  Serial.println("[Fence] Loading from Firebase...");

  if (!Firebase.RTDB.getJSON(&fbData, zonesPath.c_str())) {
    if (fbData.httpCode() == FIREBASE_ERROR_PATH_NOT_EXIST) {
      Serial.println("[Fence] No zones found");
      unloadFence();
    } else {
      Serial.println("[Fence] Request failed — keeping current fence");
    }
    return;
  }

  FirebaseJson    &zonesJson = fbData.jsonObject();
  FirebaseJsonData zoneData;
  size_t zoneCount = zonesJson.iteratorBegin();

  if (zoneCount == 0) {
    Serial.println("[Fence] No zones in database");
    zonesJson.iteratorEnd();
    unloadFence();
    return;
  }

  String zoneKey, zoneVal;
  int    zoneType;
  zonesJson.iteratorGet(0, zoneType, zoneKey, zoneVal);
  zonesJson.iteratorEnd();

  // Skip if the same zone was loaded recently
  if (fenceLoaded && zoneKey == lastZoneKey &&
      millis() - lastFenceLoad < FENCE_REFRESH_MS) {
    Serial.println("[Fence] Already loaded — skipping");
    return;
  }

  if (zoneCount > 1) {
    Serial.printf("[Fence] %u zones found — only the first is used\n",
                  (unsigned)zoneCount);
  }
  Serial.println("[Fence] Using zone: " + zoneKey);

  // Download into a buffer so a failed request cannot leave a partial fence
  static double newLat[MAX_FENCE_POINTS];
  static double newLng[MAX_FENCE_POINTS];
  int newCount = 0;

  for (int i = 0; i < MAX_FENCE_POINTS; i++) {
    runAlerts();  // the download can take many seconds
    String latPath = zonesPath + "/" + zoneKey + "/path/" + i + "/lat";
    String lngPath = zonesPath + "/" + zoneKey + "/path/" + i + "/lng";

    if (!Firebase.RTDB.getDouble(&fbData, latPath.c_str())) {
      if (fbData.httpCode() != FIREBASE_ERROR_PATH_NOT_EXIST) {
        Serial.println("[Fence] Download failed — keeping current fence");
        return;
      }
      Serial.printf("[Fence] No point at index %d — done\n", i);
      break;
    }
    double lat = fbData.doubleData();

    if (!Firebase.RTDB.getDouble(&fbData, lngPath.c_str())) {
      Serial.printf("[Fence] Point %d has no lng — keeping current fence\n", i);
      return;
    }
    double lng = fbData.doubleData();

    if (lat == 0.0 && lng == 0.0) {
      Serial.printf("[Fence] Point %d: zero coords — skipping\n", i);
      continue;
    }

    if (fabs(lat) > 90.0 || fabs(lng) > 180.0) {
      Serial.printf("[Fence] Point %d is out of range — keeping current fence\n", i);
      return;
    }

    newLat[newCount] = lat;
    newLng[newCount] = lng;
    Serial.printf("[Fence] Point %d: %.8f, %.8f\n", newCount, lat, lng);
    newCount++;
  }

  if (newCount == MAX_FENCE_POINTS) {
    Serial.printf("[Fence] Limit of %d points reached — any others are ignored\n",
                  MAX_FENCE_POINTS);
  }

  if (newCount >= 3) {
    size_t bytes   = newCount * sizeof(double);
    bool   changed = !fenceLoaded || newCount != fencePointCount ||
                     memcmp(fenceLat, newLat, bytes) != 0 ||
                     memcmp(fenceLng, newLng, bytes) != 0;
    memcpy(fenceLat, newLat, sizeof(fenceLat));
    memcpy(fenceLng, newLng, sizeof(fenceLng));
    fencePointCount = newCount;
    fenceLoaded = true;
    lastZoneKey = zoneKey;
    lastFenceLoad = millis();
    if (changed) saveFence();
    Serial.println("[Fence] Loaded " + String(fencePointCount) + " points OK");
  } else {
    unloadFence();
    Serial.println("[Fence] Not enough points — found: " + String(newCount));
  }
}

// ─────────────────────────────────────────
// BUZZER / MOTOR
// ─────────────────────────────────────────
void writeBuzzer(bool on) {
  digitalWrite(BUZZER_PIN, on != (BUZZER_ACTIVE_LOW == 1) ? HIGH : LOW);
}

void stopAll() {
  writeBuzzer(false);
  digitalWrite(MOTOR_PIN,  LOW);
  beepPhase  = false;
  motorPhase = false;
}

void runMotorPattern() {
  if (!cowOutside) return;
  if (millis() - motorTimer >= (motorPhase ? MOTOR_ON_MS : MOTOR_OFF_MS)) {
    motorPhase = !motorPhase;
    digitalWrite(MOTOR_PIN, motorPhase ? HIGH : LOW);
    motorTimer = millis();
  }
}

void runBeepPattern() {
  if (!cowOutside && !cowNear) return;
  unsigned long now = millis();
  if (beepPhase) {
    if (now - beepTimer >= beepOnMs) {
      beepPhase = false;
      writeBuzzer(false);
      beepTimer = now;
    }
  } else {
    if (now - beepTimer >= beepOffMs) {
      beepPhase = true;
      writeBuzzer(true);
      beepTimer = now;
    }
  }
}

void setCowNear() {
  stopAll();
  cowOutside = false;
  cowNear    = true;
  beepPhase  = true;
  writeBuzzer(true);
  beepTimer  = millis();
  Serial.println("[NEAR] Buzzer beeping");
}

void setCowBreached() {
  cowOutside = true;
  cowNear    = false;
  digitalWrite(MOTOR_PIN,  HIGH);
  motorPhase = true;
  motorTimer = millis();
  beepPhase = true;
  writeBuzzer(true);
  beepTimer = millis();
  Serial.println("[BREACH] Motor ON + Buzzer beeping");
}

void setCowSafe() {
  cowOutside = false;
  cowNear    = false;
  stopAll();
  Serial.println("[SAFE] Motor OFF + Buzzer OFF");
}

// ─────────────────────────────────────────
// LOAD SETTINGS
// ─────────────────────────────────────────
void loadSettings() {
  if (!firebaseReady) return;
  if (!Firebase.RTDB.getJSON(&fbData, settingsPath.c_str())) {
    Serial.println("[Settings] Using defaults");
    return;
  }
  FirebaseJson    &json = fbData.jsonObject();
  FirebaseJsonData result;

  json.get(result, "buzzerDelay");
  if (result.success) {
    String v = result.stringValue;
    v.replace(" s", ""); v.trim();
    long s = constrain(v.toInt(), 1L, (long)MAX_BEEP_GAP_S);
    unsigned long gap = (unsigned long)s * 1000UL;
    if (gap != beepOffMs) {
      beepOffMs = gap;
      Serial.println("[Settings] Beep gap: " + String(beepOffMs) + "ms");
    }
  }

  json.get(result, "nearDistance");
  if (result.success) {
    double m = result.to<String>().toDouble();
    m = m > 0 ? constrain(m, 1.0, 100.0) : nearMeters;
    if (m != nearMeters) {
      nearMeters = m;
      Serial.printf("[Settings] Near distance: %.1f m\n", nearMeters);
    }
  }
}

// ─────────────────────────────────────────
// WIFI
// ─────────────────────────────────────────
void connectWiFi() {
  WiFi.persistent(false);
  WiFi.setHostname(COW_ID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("[WiFi] Connecting");
  int t = 0;
  while (WiFi.status() != WL_CONNECTED && t < 40) {
    delay(500); Serial.print("."); t++;
    feedGPS();
  }
  Serial.println(WiFi.status() == WL_CONNECTED ?
    " OK: " + WiFi.localIP().toString() : " FAILED");
}

// ─────────────────────────────────────────
// FIREBASE SIGN-UP (anonymous)
// ─────────────────────────────────────────
void signUpFirebase() {
  lastSignUp = millis();
  signedUp   = Firebase.signUp(&fbConfig, &fbAuth, "", "");
  if (!signedUp) {
    Serial.printf("[FB] Sign-up failed: %s\n",
                  fbConfig.signer.signupError.message.c_str());
  }
}

// ─────────────────────────────────────────
// INIT COW
// ─────────────────────────────────────────
void initCow() {
  if (Firebase.RTDB.getJSON(&fbData, cowPath.c_str())) {
    Serial.println("[FB] Cow exists");
    return;
  }
  if (fbData.httpCode() != FIREBASE_ERROR_PATH_NOT_EXIST) {
    Serial.println("[FB] Could not read cow record — not creating one");
    return;
  }
  FirebaseJson json;
  json.set("name",      COW_NAME);
  json.set("tag",       COW_TAG);
  json.set("latitude",  0.0);
  json.set("longitude", 0.0);
  json.set("battery",   batteryPercent());
  json.set("signal",    "Strong");
  json.set("status",    "safe");
  json.set("buzzer",    false);
  json.set("motor",     false);
  json.set("activity",  "Unknown");
  json.set("speed",     0.0);
  if (Firebase.RTDB.setJSON(&fbData, cowPath.c_str(), &json)) {
    Serial.println("[FB] Cow created");
  } else {
    Serial.println("[FB] Cow not created: " + fbData.errorReason());
  }
}

// ─────────────────────────────────────────
// FEED GPS
// ─────────────────────────────────────────
void feedGPS() {
  while (gpsSerial.available()) gps.encode(gpsSerial.read());
  if (gps.location.isValid()) {
    lastLat  = gps.location.lat();
    lastLng  = gps.location.lng();
    gpsFixed = true;
  }
  if (gps.location.age() > GPS_STALE_MS) gpsFixed = false;
}

// True when the fix is accurate enough for the fence check
bool gpsAccurate() {
  if (gps.satellites.isValid() && gps.satellites.value() < GPS_MIN_SATS) return false;
  if (gps.hdop.isValid() && gps.hdop.hdop() > GPS_MAX_HDOP) return false;
  return true;
}

// ─────────────────────────────────────────
// FENCE CHECK + ALERTS (works offline)
// ─────────────────────────────────────────
void checkFence() {
  String newStatus = lastStatus.isEmpty() ? "safe" : lastStatus;
  if (!gpsFixed) outsideCount = 0;

  if (gpsFixed && fenceLoaded && !gpsAccurate()) {
    Serial.println("[GPS] Low-quality fix — keeping current status");
  } else if (gpsFixed && fenceLoaded) {
    bool   inside = isInsideFence(lastLat, lastLng);
    double dist   = distanceToFence(lastLat, lastLng);
    if (inside) {
      outsideCount = 0;
      double limit = nearMeters + (cowNear ? NEAR_HYSTERESIS_M : 0);
      newStatus    = dist <= limit ? "near" : "safe";
    } else {
      if (outsideCount < BREACH_CONFIRM) outsideCount++;
      if (outsideCount >= BREACH_CONFIRM) newStatus = "breach";
    }
    Serial.printf("[GPS] %.6f, %.6f — %s fence, %.1f m from edge\n",
                  lastLat, lastLng, inside ? "INSIDE" : "OUTSIDE", dist);
  } else if (gpsFixed && !fenceLoaded) {
    newStatus = "safe";
    Serial.println("[GPS] Fix OK but no fence loaded");
  } else if (gps.charsProcessed() < 10) {
    Serial.println("[GPS] No data from module — check wiring and baud rate");
  } else {
    Serial.println("[GPS] No fix");
  }

  if (newStatus != lastStatus) {
    lastStatus = newStatus;
    Serial.println("[STATUS] → " + newStatus);
    if      (newStatus == "breach") setCowBreached();
    else if (newStatus == "near")   setCowNear();
    else                            setCowSafe();
  }
}

// ─────────────────────────────────────────
// RUN ALERTS — everything that must not wait for the network
// ─────────────────────────────────────────
void runAlerts() {
  feedGPS();
  if (millis() - lastFenceCheck >= FENCE_CHECK_MS) {
    lastFenceCheck = millis();
    checkFence();
  }

  runBeepPattern();
  runMotorPattern();
}

// ─────────────────────────────────────────
// BATTERY
// ─────────────────────────────────────────
int batteryPercent() {
#ifdef BATTERY_PIN
  uint32_t total = 0;
  for (int i = 0; i < 16; i++) total += analogReadMilliVolts(BATTERY_PIN);
  float volts = total / 16.0 * 2 / 1000.0;
  return constrain((int)((volts - 3.3) / (4.2 - 3.3) * 100), 0, 100);
#else
  return 85;  // placeholder, not a measurement
#endif
}

// ─────────────────────────────────────────
// PUSH GPS
// ─────────────────────────────────────────
void pushGPS() {
  if (!Firebase.ready()) return;

  int    rssi = WiFi.RSSI();
  String sig  = rssi > -55 ? "Strong" : rssi > -70 ? "Medium" : "Weak";
  float  spd  = (gpsFixed && gps.speed.isValid()) ? gps.speed.kmph() : 0.0;
  String act  = "Resting";
  if      (spd > RUNNING_KMPH) act = "Running";
  else if (spd > MOVING_KMPH) act = "Moving";
  else if (gpsFixed)  act = "Grazing";

  FirebaseJson upd;
  upd.set("battery",  batteryPercent());
  upd.set("signal",   sig);
  upd.set("rssi",     rssi);
  upd.set("satellites", (int)gps.satellites.value());
  upd.set("lastSeen/.sv", "timestamp");  // filled in by the server
  upd.set("firmware", FIRMWARE_VERSION);
  upd.set("status",   lastStatus);
  upd.set("buzzer",   cowOutside || cowNear);
  upd.set("motor",    cowOutside);

  if (gpsFixed) {
    upd.set("latitude",  lastLat);
    upd.set("longitude", lastLng);
    upd.set("speed",     spd);
    if (fenceLoaded) upd.set("fenceDistance", distanceToFence(lastLat, lastLng));
    upd.set("activity",  act);
  } else {
    upd.set("activity", "Searching GPS...");
  }

  if (!Firebase.RTDB.updateNode(&fbData, cowPath.c_str(), &upd)) {
    Serial.println("[FB] Update failed: " + fbData.errorReason());
  }
}
