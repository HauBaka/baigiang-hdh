// Kiem thu sysinfo(): chup truoc/sau moi thao tac roi so sanh.

#include "kernel/types.h"
#include "kernel/param.h"
#include "kernel/stat.h"
#include "kernel/fcntl.h"
#include "kernel/sysinfo.h"
#include "user/user.h"

// gia tri enum cua kernel
#define FD_PIPE  1
#define FD_INODE 2
#define ZOMBIE   5

// struct lon (~35KB), khong dat tren stack
static struct sysinfo before, after;
static int total, failed;

static void
check(int ok, char *msg)
{
  total++;
  if (!ok)
    failed++;
  printf("  [%s] %s\n", ok ? "PASS" : "FAIL", msg);
}

static void
snap(struct sysinfo *s)
{
  if (sysinfo(s) < 0) {
    printf("sysinfo() failed\n");
    exit(1);
  }
}

static struct processinfo *
find_proc(struct sysinfo *s, int pid)
{
  for (int i = 0; i < s->n_procs; i++)
    if (s->processes[i].pid == pid)
      return &s->processes[i];
  return 0;
}

static struct fileinfo *
find_file(struct sysinfo *s, uint64 id)
{
  for (int i = 0; i < s->o_files; i++)
    if (s->files[i].id == id)
      return &s->files[i];
  return 0;
}

// so fd cua process pid trong s, -1 neu khong thay process
static int
n_files_of(struct sysinfo *s, int pid)
{
  struct processinfo *p = find_proc(s, pid);
  return p ? p->n_files : -1;
}

// sched_events cua process pid trong s, -1 neu khong thay process
static int
sched_of(struct sysinfo *s, int pid)
{
  struct processinfo *p = find_proc(s, pid);
  return p ? (int)p->sched_events : -1;
}

static int
has_pid(struct fileinfo *f, int pid)
{
  for (int i = 0; i < f->n_procs; i++)
    if (f->pids[i] == pid)
      return 1;
  return 0;
}

// file co trong after nhung khong co trong before
static struct fileinfo *
new_file(int nth)
{
  for (int i = 0; i < after.o_files; i++)
    if (!find_file(&before, after.files[i].id) && nth-- == 0)
      return &after.files[i];
  return 0;
}

// in ket qua sysinfo
static void
show(struct sysinfo *s)
{
  printf("Free RAM: %d bytes\n", s->free_ram);
  printf("Open files: %d\n", s->o_files);
  for (int i = 0; i < s->o_files; i++) {
    struct fileinfo *f = &s->files[i];
    printf("  file %d: type=%d mode=%c%c ref=%d pids=", i, f->type,
           f->readable ? 'r' : '-', f->writable ? 'w' : '-', f->ref);
    for (int k = 0; k < f->n_procs; k++)
      printf("%d ", f->pids[k]);
    printf("\n");
  }
  printf("Processes: %d\n", s->n_procs);
  for (int i = 0; i < s->n_procs; i++) {
    struct processinfo *p = &s->processes[i];
    printf("  pid %d: state=%d ppid=%d sched=%d files=", p->pid, p->state,
           p->p_pid, (int)p->sched_events);
    for (int k = 0; k < p->n_files; k++)
      printf("%d ", p->ofiles[k]);
    printf("\n");
  }
}

// ---------------------------------------------------------------- tests

static void
test_open_close(void)
{
  printf("Test 1: open / close\n");
  int me = getpid();

  snap(&before);
  int n = n_files_of(&before, me);
  int fd = open("README", O_RDONLY);
  snap(&after);

  struct fileinfo *f = new_file(0);
  check(after.o_files == before.o_files + 1, "open: so file mo +1");
  check(f && f->type == FD_INODE, "type = INODE");
  check(f && f->readable && !f->writable, "mode = read-only");
  check(f && f->ref == 1, "ref = 1");
  check(f && f->n_procs == 1 && has_pid(f, me), "chi process nay giu file");
  check(n_files_of(&after, me) == n + 1, "n_files cua process +1");

  int fd2 = open("README", O_RDONLY);
  snap(&after);
  check(after.o_files == before.o_files + 2,
        "open lan 2: tao struct file khac");

  close(fd);
  close(fd2);
  snap(&after);
  check(after.o_files == before.o_files, "close het: o_files ve nhu cu");
}

static void
test_dup(void)
{
  printf("Test 2: dup\n");
  int me = getpid();

  snap(&before);
  int fd = open("README", O_RDONLY);
  snap(&after);
  struct fileinfo *nf = new_file(0);
  check(nf != 0, "open: thay file moi");
  if (!nf) {
    close(fd);
    return;
  }
  uint64 id = nf->id;

  before = after;
  int fd2 = dup(fd);
  snap(&after);
  struct fileinfo *f = find_file(&after, id);
  check(after.o_files == before.o_files, "dup: khong them struct file");
  check(f && f->ref == 2, "ref = 2 (hai fd)");
  check(f && f->n_procs == 1, "n_procs = 1 (van la mot process)");
  check(n_files_of(&after, me) == n_files_of(&before, me) + 1,
        "n_files cua process +1");

  close(fd);
  snap(&after);
  f = find_file(&after, id);
  check(f && f->ref == 1, "close 1 fd: ref = 1");
  close(fd2);
  snap(&after);
  check(find_file(&after, id) == 0, "close fd cuoi: file bien mat");
}

static void
test_pipe(void)
{
  printf("Test 3: pipe\n");
  int p[2];

  snap(&before);
  pipe(p);
  snap(&after);
  check(after.o_files == before.o_files + 2, "pipe: tao 2 file");
  struct fileinfo *a = new_file(0), *b = new_file(1);
  check(a && b && a->type == FD_PIPE && b->type == FD_PIPE, "type = PIPE");
  check(a && b && a->readable != b->readable, "mot dau doc, mot dau ghi");

  close(p[0]);
  close(p[1]);
  snap(&after);
  check(after.o_files == before.o_files, "dong pipe: o_files ve nhu cu");
}

static void
test_fork(void)
{
  printf("Test 4: fork\n");
  int me = getpid();

  snap(&before);
  int fd = open("README", O_RDONLY);
  snap(&after);
  struct fileinfo *nf = new_file(0);
  check(nf != 0, "open: thay file moi");
  if (!nf) {
    close(fd);
    return;
  }
  uint64 id = nf->id;

  before = after;
  int pid = fork();
  if (pid == 0) {
    pause(30); // song de cha chup
    exit(0);
  }
  snap(&after);
  struct fileinfo *f = find_file(&after, id);
  struct processinfo *c = find_proc(&after, pid);
  check(after.n_procs == before.n_procs + 1, "fork: so process +1");
  check(after.o_files == before.o_files, "fork: khong them struct file");
  check(c && c->p_pid == me, "parent cua con = process nay");
  check(f && f->ref == 2, "ref = 2 (cha + con)");
  check(f && f->n_procs == 2 && has_pid(f, me) && has_pid(f, pid),
        "pids gom ca cha va con");

  wait(0);
  snap(&after);
  check(find_proc(&after, pid) == 0, "sau wait: con bien mat");
  f = find_file(&after, id);
  check(f && f->ref == 1, "ref ve 1");
  close(fd);
}

static void
test_zombie(void)
{
  printf("Test 5: zombie\n");

  int pid = fork();
  if (pid == 0)
    exit(0);
  // doi con thoat (toi da ~50 tick)
  struct processinfo *c = 0;
  for (int i = 0; i < 50; i++) {
    snap(&after);
    c = find_proc(&after, pid);
    if (c && c->state == ZOMBIE)
      break;
    pause(1);
  }
  check(c && c->state == ZOMBIE, "state = ZOMBIE");
  check(c && c->n_files == 0, "zombie da dong het file");

  wait(0);
  snap(&after);
  check(find_proc(&after, pid) == 0, "sau wait: process bi don");
}

static void
test_sched(void)
{
  printf("Test 6: so lan scheduling\n");
  int me = getpid();

  snap(&before);
  for (int i = 0; i < 5; i++)
    pause(1); // ngu roi tinh day
  snap(&after);
  int s0 = sched_of(&before, me);
  int s1 = sched_of(&after, me);
  printf("  sched_events: %d -> %d\n", s0, s1);
  check(s0 >= 0 && s1 >= s0 + 5, "sched_events tang >= 5 sau 5 lan pause");
}

static void
test_many_files(void)
{
  printf("Test 7: mo nhieu file\n");
  int fds[10];

  snap(&before);
  for (int i = 0; i < 10; i++)
    fds[i] = open("README", O_RDONLY);
  snap(&after);
  check(after.o_files == before.o_files + 10, "mo 10 file: o_files +10");

  for (int i = 0; i < 10; i++)
    close(fds[i]);
  snap(&after);
  check(after.o_files == before.o_files, "dong het: o_files ve nhu cu");
}

static void
test_bad_address(void)
{
  printf("Test 8: dia chi sai\n");
  check(sysinfo((struct sysinfo *)0x3fffffffffUL) < 0, "sat MAXVA: -1");
  check(sysinfo((struct sysinfo *)0) < 0, "dia chi 0 (khong ghi duoc): -1");
  check(sysinfo((struct sysinfo *)((uint64)sbrk(0) + 8192)) < 0,
        "dia chi vuot qua sz: -1");
}

// sbrk cap/tra page that -> free_ram doi theo
static void
test_free_ram(void)
{
  printf("Test 10: free_ram\n");
  int n = 10 * 4096;

  snap(&before);
  sbrk(n);
  snap(&after);
  int grown = after.free_ram;
  printf("  free_ram: %d -> %d\n", before.free_ram, grown);
  check(before.free_ram > 0 && before.free_ram % 4096 == 0,
        "free_ram > 0, chia het PGSIZE");
  // co the giam them vai page cho page table
  check(grown <= before.free_ram - n, "sbrk 10 page: giam >= 10 page");

  sbrk(-n);
  snap(&after);
  check(after.free_ram == grown + n, "sbrk -10 page: tang dung 10 page");
}

// ref == so fd tro toi file
static void
test_consistency(void)
{
  printf("Test 9: nhat quan ref\n");
  int ok = 1;

  snap(&after);
  for (int i = 0; i < after.o_files; i++) {
    int fds = 0;
    for (int p = 0; p < after.n_procs; p++)
      for (int k = 0; k < after.processes[p].n_files; k++)
        if (after.processes[p].ofiles[k] == i)
          fds++;
    if (fds != after.files[i].ref)
      ok = 0;
  }
  check(ok, "ref == so fd tro toi file, voi moi file");
}

int
main(void)
{
  snap(&after);
  show(&after);
  printf("\n");

  test_open_close();
  test_dup();
  test_pipe();
  test_fork();
  test_zombie();
  test_sched();
  test_many_files();
  test_bad_address();
  test_consistency();
  test_free_ram();

  printf("\n%d/%d PASS\n", total - failed, total);
  exit(failed ? 1 : 0);
}
