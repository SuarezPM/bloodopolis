// The original engine (MicropolisCore 7fc3e6fc with stray-read.diff) without a screen, for the comparison with the port.
//   reference STEPS SEED ANIMATE CITY [SCRIPT]   CITY: a file, new, or gen:SEED; SCENARIO=1..8 loads the file as that scenario.  A line "step hash" for every step; ANIMATE 1 also moves the tiles after each step.
//   SCRIPT has lines of 7 numbers: step, action, five arguments; each action is done before that step and prints a line too
//   DUMP=STEP                              the whole state after that step instead (-1: after loading)
#include <cstdio>
#include <new>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <cmath>
#include <string>
#include <vector>
#include <map>
#include <list>
#include <cstdarg>
#include <sys/stat.h>
#include <sys/time.h>
#include <sys/file.h>
#include <sys/types.h>
#include <unistd.h>
#include <errno.h>
#include <ctype.h>
#include <assert.h>
#define private public
#define protected public
#include "micropolis.h"
#undef private
#undef protected

extern "C" int gettimeofday(struct timeval *t, void *) noexcept { t->tv_sec = 1000000000; t->tv_usec = 0; return 0; }

static const uint64_t START = 14695981039346656037ull, PRIME = 1099511628211ull;
static FILE *out;
static bool text;
static uint64_t H;
static void part(const char *name, int64_t v) { if (text) fprintf(out, "%s %lld\n", name, (long long)v); H = (H ^ (uint64_t)v) * PRIME; }
template <class T> static int64_t bytes(const T *p, size_t n) { uint64_t h = START; for (size_t i = 0; i < n; i++) h = (h ^ (uint64_t)(int64_t)p[i]) * PRIME; return (int64_t)h; }
static int64_t bits(float f) { uint32_t u; memcpy(&u, &f, 4); return u; }

// The news for the player and the sounds, as the port keeps them: number, picture, important, place
static uint64_t news = START;
static bool asked = false;
struct Ear : ConsoleCallback {
  void sendMessage(Micropolis *, emscripten::val, int id, int x, int y, bool picture, bool important) override {
    uint32_t e = id | (picture | important << 1) << 8 | ((x + 1) & 255) << 16 | (uint32_t)((y + 1) & 255) << 24;
    news = (news ^ e) * PRIME;
  }
  void tell(uint32_t what, int x, int y) { news = (news ^ (what | ((x + 1) & 255) << 16 | (uint32_t)((y + 1) & 255) << 24)) * PRIME; }
  // sounds have 128 and more; those of the window ("interface") aren't the engine's, and that of an earthquake comes with the shaking
  void makeSound(Micropolis *, emscripten::val, std::string channel, std::string sound, int x, int y) override {
    static const std::map<std::string, int> number = {{"ExplosionHigh", 128}, {"Explosion-High", 128}, {"ExplosionLow", 129}, {"Explosion-Low", 129}, {"HonkHonkLow", 130}, {"FogHornLow", 131}, {"Monster", 132}, {"HeavyTraffic", 133}};
    if (channel != "city" || (x == -1 && y == -1)) return;
    auto n = number.find(sound);
    tell(n == number.end() ? 127 : n->second, x, y);
  }
  void startEarthquake(Micropolis *, emscripten::val, int strength) override { tell(140, strength / 100, 0); } // the port keeps hundreds
  void showBudgetAndWait(Micropolis *, emscripten::val) override { if (!asked) tell(141, -1, -1); } // not when the player opens it: the page does that by itself
  void didLoseGame(Micropolis *, emscripten::val) override { tell(142, -1, -1); }
};

static uint64_t state(Micropolis &m) {
  H = START;
#include "state.h"
  part("news", news);
  return H;
}

// What a player does. The same numbers as in engine/main.blood.
static void act(Micropolis &m, int op, int a, int b, int c, int d, int e, int *result) {
  switch (op) {
    case 0: *result = m.doTool((EditingTool)a, b, c); break;
    case 1: m.toolDrag((EditingTool)a, b, c, d, e); break;
    case 2: m.setCityTax(a); break;
    case 3: m.setFunds(a); break;
    case 4: m.setGameLevelFunds((GameLevel)a); break;
    case 5: {                                         // setFundingPercent of emscripten.cpp
      float percent = b / 100.0f;
      if (a == 0) { m.roadPercent = percent; m.roadSpend = (Quad)(m.roadFund * percent); }
      if (a == 1) { m.policePercent = percent; m.policeSpend = (Quad)(m.policeFund * percent); }
      if (a == 2) { m.firePercent = percent; m.fireSpend = (Quad)(m.fireFund * percent); }
      m.updateFundEffects();
      break;
    }
    case 6:
      if (a == 0) m.makeFire();
      if (a == 1) m.makeFlood();
      if (a == 2) m.makeTornado();
      if (a == 3) m.makeEarthquake();
      if (a == 4) m.makeMonster();
      if (a == 5) m.makeMeltdown();
      if (a == 6) m.makeFireBombs();
      break;
    case 7: m.setSpeed(a); break;
    case 8: m.setAutoBudget(a); break;
    case 9: m.setAutoBulldoze(a); break;
    case 10: m.setEnableDisasters(a); break;
    case 11: asked = true; m.doBudgetFromMenu(); asked = false; break;
  }
}

// loadScenario of fileio.cpp, which stops natively because it makes a string from NULL
static bool scenario(Micropolis &m, int s, const char *file) {
  static const int year[] = {0, 0, 6, 44, 65, 57, 72, 110, 147};
  m.setGameLevel(LEVEL_EASY);
  m.scenario = (Scenario)s; m.cityTime = year[s] * 48 + 2; m.setFunds(s == 1 ? 5000 : 20000);
  m.setSpeed(3); m.setCityTax(7);
  if (!m.loadFileData(file)) return false;
  m.initWillStuff(); m.initFundingLevel(); m.updateFunds(); m.invalidateMaps();
  m.initSimLoad = 1; m.doInitialEval = false; m.doSimInit();
  return true;
}

int main(int c, char **v) {
  if (c < 5) return 2;
  out = fdopen(dup(1), "w");
  if (!freopen("/dev/null", "w", stdout)) return 3;
  int steps = atoi(v[1]), seed = atoi(v[2]);
  bool animate = atoi(v[3]);
  const char *d = getenv("DUMP");
  int dump = d ? atoi(d) : -2;
  Micropolis &m = *new (calloc(1, sizeof(Micropolis))) Micropolis;
  m.setCallback(new Ear(), emscripten::val::null());
  m.init();
  if (!strncmp(v[4], "gen:", 4)) m.generateSomeCity(atoi(v[4] + 4));
  else if (getenv("SCENARIO")) { if (!scenario(m, atoi(getenv("SCENARIO")), v[4])) return 4; }
  else if (strcmp(v[4], "new") && !m.loadCity(v[4])) return 4;
  m.enableSound = true; // a city's file may have turned it off
  int maps = getenv("MAPS") ? atoi(getenv("MAPS")) : 0;           // MAPS=N: the bare map after every N steps, and nothing else
  if (maps) {
    m.seedRandom(seed); m.setSpeed(3); m.setPasses(1);
    for (int t = 0; t < steps; t++) { m.simTick(); if (animate) m.animateTiles(); if (t % maps == maps - 1) fwrite(m.mapBase, 2, WORLD_W * WORLD_H, out); }
    fflush(out); return 0;
  }
  FILE *script = c > 5 ? fopen(v[5], "r") : NULL;
  int s[7], more = 0, result = 9;
  auto next = [&] { more = script && fscanf(script, "%d %d %d %d %d %d %d", s, s + 1, s + 2, s + 3, s + 4, s + 5, s + 6) == 7; };
  next();
  m.seedRandom(seed); m.setSpeed(3); m.setPasses(1);
  news = START;
  if (dump == -1) text = true;
  uint64_t h = state(m);
  if (dump == -2) fprintf(out, "-1 %016llx\n", (unsigned long long)h);
  for (int t = 0; t < steps && (dump == -2 || t <= dump); t++) {
    for (; more && s[0] <= t; next()) { act(m, s[1], s[2], s[3], s[4], s[5], s[6], &result); if (dump == -2) fprintf(out, "%d act %d %d %d %d %d %d: %d %016llx\n", t, s[1], s[2], s[3], s[4], s[5], s[6], result, (unsigned long long)state(m)); }
    m.simTick();
    if (animate) m.animateTiles();
    text = t == dump;
    if (dump == -2 || text) h = state(m);
    if (dump == -2) fprintf(out, "%d %016llx\n", t, (unsigned long long)h);
  }
  fflush(out);
  if (getenv("SAVE")) {                                           // SAVE=1: at the end the file that the original would write, as it is
    m.saveFile("/tmp/saved");
    FILE *f = fopen("/tmp/saved", "rb");
    for (int x; (x = fgetc(f)) != EOF;) fputc(x, out);
  }
  return 0;
}
