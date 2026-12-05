#include "types.h"
#include "riscv.h"
#include "defs.h"
#include "param.h"
#include "memlayout.h"
#include "spinlock.h"
#include "sleeplock.h"
#include "proc.h"
#include "vm.h"
#include "sysinfo.h"

uint64
sys_exit(void)
{
  int n;
  argint(0, &n);
  kexit(n);
  return 0; // not reached
}

uint64
sys_getpid(void)
{
  return myproc()->pid;
}

uint64
sys_fork(void)
{
  return kfork();
}

uint64
sys_wait(void)
{
  uint64 p;
  argaddr(0, &p);
  return kwait(p);
}

uint64
sys_sbrk(void)
{
  uint64 addr;
  int t;
  int n;

  argint(0, &n);
  argint(1, &t);
  addr = myproc()->sz;

  if (t == SBRK_EAGER || n < 0) {
    if (growproc(n) < 0) {
      return -1;
    }
  } else {
    // Lazily allocate memory for this process: increase its memory
    // size but don't allocate memory. If the processes uses the
    // memory, vmfault() will allocate it.
    if (addr + n < addr)
      return -1;
    if (addr + n > TRAPFRAME)
      return -1;
    myproc()->sz += n;
  }
  return addr;
}

uint64
sys_pause(void)
{
  int n;
  uint ticks0;

  argint(0, &n);
  if (n < 0)
    n = 0;
  acquire(&tickslock);
  ticks0 = ticks;
  while (ticks - ticks0 < n) {
    if (killed(myproc())) {
      release(&tickslock);
      return -1;
    }
    sleep_prepare(&ticks);
    release(&tickslock);
    sleep();
    acquire(&tickslock);
  }
  release(&tickslock);
  return 0;
}

uint64
sys_kill(void)
{
  int pid;

  argint(0, &pid);
  return kkill(pid);
}

// return how many clock tick interrupts have occurred
// since start.
uint64
sys_uptime(void)
{
  uint xticks;

  acquire(&tickslock);
  xticks = ticks;
  release(&tickslock);
  return xticks;
}

uint64
sys_trace(void)
{
  int mask;
  argint(0, &mask);
  myproc()->tracemask = mask;
  return 0;
}

// struct sysinfo ~35KB nen de static; khoa de moi lan chi 1 process dung
static struct sysinfo sysinfo_buf;
static struct sleeplock sysinfo_lock;

void
sysinfoinit(void)
{
  initsleeplock(&sysinfo_lock, "sysinfo");
}

uint64
sys_sysinfo(void)
{
  uint64 addr;
  int r;

  argaddr(0, &addr);

  acquiresleep(&sysinfo_lock);
  sysinfo_buf.o_files = 0;
  sysinfo_buf.n_procs = 0;
  collect_files(&sysinfo_buf);
  collect_procs(&sysinfo_buf);
  sysinfo_buf.free_ram = collect_freeram();
  r = copyout(myproc()->pagetable, myproc()->sz, addr, (char *)&sysinfo_buf,
              sizeof(sysinfo_buf));
  releasesleep(&sysinfo_lock);

  return r < 0 ? -1 : 0;
}

// Bat co de lan exec ke tiep in page table
uint64
sys_printvm(void)
{
  myproc()->printPgtb = 1;
  return 0;
}

uint64
sys_pgaccess(void)
{
  uint64 va, buff;
  int pages;

  argaddr(0, &va);
  argint(1, &pages);
  argaddr(2, &buff);

  if (pages <= 0 || pages > 64) // mask chi co 64 bit
    return -1;

  va = PGROUNDDOWN(va);
  if (va >= MAXVA || pages > (MAXVA - va) / PGSIZE)
    return -1;

  struct proc *p = myproc();
  uint64 mask = 0;
  for (int i = 0; i < pages; i++) {
    pte_t *pte = walk(p->pagetable, va + i * PGSIZE, 0);

    if (pte && (*pte & PTE_V) && (*pte & PTE_U) && (*pte & PTE_A)) {
      mask |= 1UL << i;
      *pte &= ~PTE_A;
    }
  }
  sfence_vma();

  if (copyout(p->pagetable, p->sz, buff, (char *)&mask, (pages + 7) / 8) < 0)
    return -1;

  return 0;
}
