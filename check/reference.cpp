// The original engine (MicropolisCore 7fc3e6fc with stray-read.diff) without a screen, for the comparison with the port.
//   reference STEPS SEED ANIMATE CITY      a line "step hash" for every step; ANIMATE 1 also moves the tiles after each step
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

static uint64_t state(Micropolis &m) {
  H = START;
#include "state.h"
  return H;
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
  m.setCallback(new ConsoleCallback(), emscripten::val::null());
  m.init();
  if (strcmp(v[4], "new") && !m.loadCity(v[4])) return 4;
  m.seedRandom(seed); m.setSpeed(3); m.setPasses(1);
  if (dump == -1) text = true;
  uint64_t h = state(m);
  if (dump == -2) fprintf(out, "-1 %016llx\n", (unsigned long long)h);
  for (int t = 0; t < steps && (dump == -2 || t <= dump); t++) {
    m.simTick();
    if (animate) m.animateTiles();
    text = t == dump;
    if (dump == -2 || text) h = state(m);
    if (dump == -2) fprintf(out, "%d %016llx\n", t, (unsigned long long)h);
  }
  fflush(out);
  return 0;
}
