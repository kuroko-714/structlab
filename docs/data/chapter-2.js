'use strict';

window.DS ??= [];
window.DS[2] = {
  lessons: [
    {
      title: '线性表和位序',
      text: [
        '线性表是由 n 个数据特性相同的元素组成的有限序列。n 是表长，n 可以为 0。非空时首元素没有直接前驱，尾元素没有直接后继，中间元素各有一个直接前驱和直接后继。',
        '取值 GetElem 给定位置，问该处是什么。定位 LocateElem 给定值，问它第一次出现在哪里。位序从 1 开始，取值和删除要求 1 ≤ i ≤ n，插入允许 i = n + 1。',
      ],
      example:
        '表 (10, 30, 20, 30) 的长度是 4。GetElem(L, 3) 取出 20，LocateElem(L, 30) 定位到第 2 个元素。即使元素有重复、没有按数值排序，它仍是线性表。',
      tip: '“线性”说的是元素之间的关系。只要维持这种关系，顺序表和链表都能表示线性表。',
    },
    {
      title: '顺序表的结构与寻址',
      text: [
        '顺序表把元素连续存放。这里用 data[MAXSIZE] 预留容量，用 length 记录实际元素个数。初始化只要把 length 设为 0。若形式参数是 SeqList *L，就用 L->length 访问成员。',
        '第 i 个元素对应 data[i−1]。设每个元素占 d 字节，地址为 LOC(a₁) + (i−1) × d，按位序取值只需 O(1)。无序表按值顺序查找最坏需比较 n 次。',
      ],
      example:
        '首地址 2000、元素宽度 4 字节，第 3 个元素跳过 2 格，地址是 2008。若共有 5 个互异元素，各元素被成功查到的概率相同，平均比较 (1+2+3+4+5)/5 = 3 次。',
      tip: 'length 为 4 时，已有元素的下标是 0～3。若容量还有空余，下标 4 是下一处可写位置。',
      code: '#define MAXSIZE 100\ntypedef int ElemType;\ntypedef struct {\n    ElemType data[MAXSIZE];\n    int length;\n} SeqList;\n\nvoid init(SeqList *L) {\n    L->length = 0;\n}\n\nint get(const SeqList *L, int pos, ElemType *out) {\n    if (pos < 1 || pos > L->length) return 0;\n    *out = L->data[pos - 1];\n    return 1;\n}',
      pseudo: '初始化时令表长为 0。\n取值时先检查位序，合法时将数组下标 pos − 1 处的值交给调用者。',
    },
    {
      title: '顺序表的插入',
      text: [
        '在第 pos 个位置插入 e，就是让 e 占据下标 pos−1。表长 n 时先检查 1 ≤ pos ≤ n+1，再检查容量。',
        '从旧末尾 j = n−1 倒着数，直到 j = pos−1，每次把 data[j] 搬到 data[j+1]。写入 e 后才更新表长。共移动 n−pos+1 个元素，各位置等可能时平均移动 n/2 个。',
      ],
      example:
        '把 25 插到 (10, 20, 30, 40) 的第 3 位。\n① j = 3，把 40 从下标 3 移到 4。\n② j = 2，把 30 从下标 2 移到 3。\n③ j = 1，条件不成立，把 25 写入下标 2，表长变成 5。',
      tip: '先搬 30 会覆盖尚未移动的 40。表尾追加时 pos = n+1，循环一次也不执行，这正是需要的结果。',
      code: '#define MAXSIZE 100\ntypedef int ElemType;\ntypedef struct {\n    ElemType data[MAXSIZE];\n    int length;\n} SeqList;\n\nint insertion(SeqList *L, int pos, ElemType e) {\n    if (pos < 1 || pos > L->length + 1) return 0;\n    if (L->length == MAXSIZE) return 0;\n    for (int j = L->length - 1; j >= pos - 1; --j)\n        L->data[j + 1] = L->data[j];\n    L->data[pos - 1] = e;\n    ++L->length;\n    return 1;\n}',
      pseudo:
        '若 pos 不在 1 到表长 + 1 之间或表已满，返回失败\n从末元素到第 pos 个元素，依次向右移动一格\n把 e 写入下标 pos − 1 的位置\n表长加 1，返回成功',
    },
    {
      title: '顺序表的删除与压缩',
      text: [
        '删除第 pos 个元素时，先把 data[pos−1] 的值保存好。后面各元素从前往后依次左移一格，最后将 length 减 1。共移动 n−pos 个元素，等概率删除时平均移动 (n−1)/2 个。',
        '批量删除可以只扫一遍。读下标 i 检查所有旧元素，写下标 k 只在保留元素时增加。写之前始终有 k ≤ i，因此还没读到的元素不会被覆盖。',
      ],
      example:
        '在 (5, 2, 5, 5, 9) 中删除全部 5。读到 2 时写入下标 0，读到 9 时写入下标 1。最终 k = 2，把 length 改成 2，表中只剩 (2, 9)。',
      tip: '删除后数组尾部可以残留旧数据。只在下标 0 到 length−1 之间访问有效元素。',
      code: '#define MAXSIZE 100\ntypedef int ElemType;\ntypedef struct {\n    ElemType data[MAXSIZE];\n    int length;\n} SeqList;\n\nint erase(SeqList *L, int pos, ElemType *out) {\n    if (pos < 1 || pos > L->length) return 0;\n    *out = L->data[pos - 1];\n    for (int j = pos; j < L->length; ++j)\n        L->data[j - 1] = L->data[j];\n    --L->length;\n    return 1;\n}',
      pseudo:
        '检查 pos 是否在 1 到表长之间\n保存第 pos 个元素\n从第 pos+1 个到末元素依次左移一格\n表长减 1，返回成功',
    },
    {
      title: '单链表与头结点',
      text: [
        '单链表结点由数据域 data 和后继指针 next 组成，物理地址可以分散。带头结点时，头指针 L 指向额外的头结点，首元结点才是第一个存数据的结点。',
        '普通带头单链表中，L->next == NULL 表示空表。求表长或按值查找从 L->next 出发。找第 i 个数据结点也可以从 L 出发，安全地沿 next 前进 i 次。',
      ],
      example:
        'L → 21 → 18 → 30 → NULL。L 是头指针，L->next 指向 21。若 p 从 L 出发，走 2 步就到达 18。表长是 3，查第 4 位会失败。',
      tip: '清空表时释放所有数据结点并保留头结点，销毁表时连头结点也要释放。释放当前结点前先保存其后继。',
      code: '#include <stdlib.h>\ntypedef struct LNode {\n    int data;\n    struct LNode *next;\n} LNode;\n\nint length(const LNode *L) {\n    int n = 0;\n    for (const LNode *p = L->next; p; p = p->next)\n        ++n;\n    return n;\n}',
      pseudo:
        '从首元结点出发，计数置零\n每遇到一个数据结点就计数加一，沿 next 前进\n遇到空指针时返回计数',
    },
    {
      title: '单链表的建表与增删',
      text: [
        '头插法每次把新结点接在头结点之后，结果与输入顺序相反。尾插法保留一个尾指针 r，每次接上新结点 s 后令 r = s，能按原顺序在线性时间内建表。',
        '要在 p 后插入 s，先让 s 接上原后继，再修改 p->next。要删除 p 后的结点 q，先让 p 跳过 q，再释放 q。已知前驱时改链只需 O(1)，按位序找前驱最坏需 O(n)。',
      ],
      example:
        'L → 2 → 5 → 5 → 7。让 p 停在 2，删除第一个 5 后，p->next 仍指向 5。再删一次后才轮到 7。若删除后立刻让 p 前进，第二个 5 就会漏掉。',
      tip: '插入时先写 p->next = s 再写 s->next = p->next 会让 s 指向自己，原后继也会丢失。',
      code: '#include <stdlib.h>\ntypedef struct LNode {\n    int data;\n    struct LNode *next;\n} LNode;\n\nvoid insertAfter(LNode *p, LNode *s) {\n    s->next = p->next;\n    p->next = s;\n}\n\nint removeAfter(LNode *p) {\n    LNode *q = p->next;\n    if (!q) return 0;\n    p->next = q->next;\n    free(q);\n    return 1;\n}',
      pseudo:
        '插入时，新结点先接上原后继，前驱再接新结点。\n删除时，若后继存在，让前驱越过后继，再释放被删结点。',
    },
    {
      title: '循环链表与约瑟夫问题',
      text: [
        '带头单循环链表的尾结点指回头结点 L，空表满足 L->next == L。从 L->next 遍历，到 p == L 时结束。非空时若只保存尾指针 R，头结点是 R->next，首元结点是 R->next->next。',
        '约瑟夫问题用不带头结点的环更直观。当前人员报 1，前进 m−1 次找到要出列的人。让前驱绕过此人，并从后继重新报 1。',
      ],
      example:
        '8 人从 1 号起报数，报到 3 出列。先删 3，使 2 指向 4；再从 4 起报数，删 6，使 5 指向 7。接下来 7、8、1，删 1。完整次序为 3、6、1、5、2、8、4、7。',
      tip: '先确认链表是否有头结点。若用带头的环模拟报数，绕回头结点时要跳过它。',
    },
    {
      title: '双向链表的指针调整',
      text: [
        '双向链表比单链表多一个前驱指针 prior。给定 p，可以用 p->prior 在 O(1) 时间取得前驱。代价是每个结点多占一个指针的空间，增删时要维护两个方向。',
        '在 p 前插入 s 时，让 s 先指向两位邻居，再修改邻居的指针。完成后沿两个方向检查，若 p 有前驱应满足 p->prior->next == p。',
      ],
      example:
        'A ⇄ B ⇄ C ⇄ D 中 p 指向 C，s 指向 X。先让 X.prior 指 B、X.next 指 C，再把 B.next 设为 X、C.prior 设为 X。结果为 A ⇄ B ⇄ X ⇄ C ⇄ D。',
      tip: '如果先改 p->prior 而没有保存 B，接下来就不能再通过 p->prior 找到 B。',
      code: 'typedef struct DNode {\n    char data;\n    struct DNode *prior, *next;\n} DNode;\n\nvoid insertBefore(DNode *p, DNode *s) {\n    s->prior = p->prior;\n    s->next = p;\n    p->prior->next = s;\n    p->prior = s;\n}',
      pseudo: '新结点的前驱设为 B，后继设为 C\n让 B 的后继改指新结点\n让 C 的前驱改指新结点',
    },
    {
      title: '有序表归并与多项式相加',
      text: [
        '合并两个非递减表时，让两个指针各指向一个表里当前最小的未处理元素。每次取较小者接到结果尾部，只推进取走元素的那一侧。一个表用完后，把另一个表剩余部分接上。',
        '若复用原链表结点，时间为 O(m+n)，额外空间为 O(1)。稀疏多项式用（系数，指数）表示每一项，按指数归并。遇到相同指数就合并系数，和为零则省略该项。',
      ],
      example:
        '(1,7,8) 和 (2,4,6,8,10,11) 保留重复值归并，得到 (1,2,4,6,7,8,8,10,11)。若转为多项式相加，9x⁸ 和 −9x⁸ 会完全抵消。',
      tip: '归并、求集合并集和多项式相加遇到相等关键字时处理不同。先看题目要求保留、去重还是合并系数。',
    },
    {
      title: '旋转、分隔与判环',
      text: [
        '长度为 n 的非空链表向右旋转 k 步，只需旋转 k mod n 步。可以先连成环，再在新尾处断开。若要按值 x 稳定分隔，把小于 x 和其余结点分别尾插到两条链上，最后接起来。',
        '判断普通单链表是否有环时，慢指针走一步，快指针走两步。快指针遇到空说明无环。若相遇，让一个指针回到第一个数据结点，另一个留在相遇处，改为同速，再次相遇处就是入环点。',
      ],
      example:
        '1 → 2 → 3 → 4 → 5 右移 7 步等于右移 2 步。新尾是第 5−2 = 3 个结点，断开 3 与 4 后得到 4 → 5 → 1 → 2 → 3。',
      tip: '快指针走两步前要同时检查 fast 和 fast->next。分隔链表时要把后半链的尾指针域置空，防止旧链接导致意外成环。',
    },
  ],
  questions: [
    {
      type: 'choice',
      l: 0,
      q: '线性表 L = (20, 10, 20, 30)，LocateElem 返回指定值首次出现的位序。LocateElem(L, 20) 的返回值是？',
      opts: ['0', '1', '2', '3'],
      a: 1,
      why: '位序从 1 开始。首个 20 在第 1 位，对应数组下标 0。',
    },
    {
      type: 'choice',
      l: 1,
      q: '一个无序顺序表含有 9 个互不相同的元素。各元素被成功查到的概率相同，顺序查找平均比较多少次？',
      opts: ['1', '4', '5', '9'],
      a: 2,
      why: '落在第 i 位就比较 i 次。平均值为 (1+2+…+9)/9 = 5。',
    },
    {
      type: 'choice',
      l: 2,
      q: '将 25 插到顺序表 (10, 20, 30, 40) 的第 3 位。为避免覆盖，先后移动哪些元素？',
      opts: ['先 40 再 30', '先 30 再 40', '只移 40', '先 40 再 30 再 20'],
      a: 0,
      why: '新元素要占用下标 2，需依次将下标 3、2 的元素右移。下标 1 的 20 留在原处。',
    },
    {
      type: 'choice',
      l: 3,
      q: '长度为 n 且 n ≥ 1 的顺序表，若删除每个元素的概率相同，平均需移动多少个元素？',
      opts: ['n', 'n/2', '(n+1)/2', '(n−1)/2'],
      a: 3,
      why: '删第 1 位要移 n−1 个，删末位移 0 个，均值为 (n−1)/2。',
    },
    {
      type: 'choice',
      l: 4,
      q: '以下哪个条件表示已经初始化的带头结点普通单链表 L 为空？',
      opts: ['L == NULL', 'L->next == NULL', 'L->next == L', 'L->data == 0'],
      a: 1,
      why: '空表仍有头结点，后继为空。如果是带头的循环链表，头结点的后继才会指回自身。',
    },
    {
      type: 'choice',
      l: 5,
      q: '单链表中 p 的原后继为 q。将新结点 s 插到 p 和 q 之间，应执行哪一组语句？',
      opts: [
        'p->next=s; s->next=p->next;',
        's->next=p; p->next=s;',
        's->next=p->next; p->next=s;',
        's->next=p->next; p=s;',
      ],
      a: 2,
      why: '先让 s 连上 q，再让 p 连上 s。只改局部变量 p 的值无法改变原结点的后继。',
    },
    {
      type: 'choice',
      l: 6,
      q: '非空带头单循环链表只保存了指向最后一个数据结点的指针 R。哪个表达式指向首元结点？',
      opts: ['R->next->next', 'R->next', 'R->prior', 'R->data'],
      a: 0,
      why: 'R->next 先回到头结点，再走一步才到首元结点。整个过程只需两次取后继。',
      featured: true,
    },
    {
      type: 'choice',
      l: 7,
      q: '给定头指针和某个非首数据结点 p 的指针，分别在普通单链表、双向链表中查找 p 的直接前驱。最坏时间复杂度依次为？',
      opts: ['O(1)、O(1)', 'O(1)、O(n)', 'O(n)、O(n)', 'O(n)、O(1)'],
      a: 3,
      why: '单链表从头找满足 q->next == p 的 q，双向链表直接读取 p->prior。',
      featured: true,
    },
    {
      type: 'choice',
      l: 8,
      q: '长度分别为 4、6 的两个递增顺序表，按两路归并法保留全部元素。两个表的元素之间最多比较几次？',
      opts: ['4', '6', '9', '10'],
      a: 2,
      why: '每比较一次就选出一个元素，至少最后一个元素无需比较。两表交替用尽时可达 4+6−1 = 9。',
    },
    {
      type: 'choice',
      l: 9,
      q: '稳定分隔链表 4 → 1 → 5 → 3 → 2，把小于 4 的元素放在前面，其余元素放在后面。两组内部维持原次序，结果是？',
      opts: ['1 2 3 4 5', '1 3 2 4 5', '2 3 1 5 4', '4 5 1 3 2'],
      a: 1,
      why: '小于 4 的元素依次为 1、3、2，剩余组依次为 4、5。分别尾插后连接两组。',
    },
    {
      type: 'blank',
      l: 1,
      q: '顺序表首元素的字节地址为 2000，每个元素占 4 字节。第 3 个元素的地址为 ____。',
      a: ['2008'],
      why: '第 3 个元素前面有 2 个元素，地址为 2000 + 2 × 4。',
    },
    {
      type: 'blank',
      l: 2,
      q: '顺序表表长为 12，在第 5 位插入一个新元素，需向后移动 ____ 个旧元素。',
      a: ['8'],
      why: '第 5 至 12 位都要移动，包含两个端点，共 12−5+1 = 8 个。',
    },
    {
      type: 'blank',
      l: 3,
      q: '顺序表 (4, 4, 3, 4, 2) 删除所有等于 4 的元素后，length 应更新为 ____。',
      a: ['2'],
      why: '有效前缀只剩 3 和 2，写下标最终是 2。',
    },
    {
      type: 'blank',
      l: 5,
      q: '从空表开始，将 1、2、3、4 依次用头插法建立单链表。首元结点的数据是 ____。',
      a: ['4'],
      why: '每个新结点都放到最前端，得到 4 → 3 → 2 → 1。',
    },
    {
      type: 'blank',
      l: 6,
      q: '8 个人编号 1～8，按编号围成一圈，从 1 号开始报 1，报 3 的人出列，从其后继重报 1。全部出列的次序是 ____（连续写 8 个数字）。',
      a: ['36152847', '3 6 1 5 2 8 4 7', '3,6,1,5,2,8,4,7', '3、6、1、5、2、8、4、7'],
      why: '先删 3、6，再从 7 报到 1，删除 1。余下 2、4、5、7、8，从 2 起报，依次删 5、2、8、4，最后是 7。',
      featured: true,
    },
    {
      type: 'blank',
      l: 7,
      q: '双向链表比单链表多一个直接前驱指针。结点字段为 data、prior、next，p 是结点指针。取 p 所指结点的前驱指针应写 ____。',
      a: ['p->prior', '(*p).prior'],
      why: 'prior 指向前驱，next 指向后继。指针访问成员用 ->。',
      featured: true,
    },
    {
      type: 'blank',
      l: 8,
      q: '用非零项表示稀疏多项式，(7 + 3x + 9x⁸ + 5x¹⁷) 与 (8x + 22x⁷ − 9x⁸) 相加后有 ____ 个非零项。',
      a: ['4'],
      why: '一次项合并成 11x，八次项抵消。剩下 7、11x、22x⁷、5x¹⁷。',
    },
    {
      type: 'judge',
      l: 0,
      q: '线性表中相邻的元素在存储器中的地址必然连续。',
      a: false,
      why: '顺序表的相邻元素连续存放。链表也表示线性表，却可以把结点分散存放。',
    },
    {
      type: 'judge',
      l: 1,
      q: '在容量为 100、当前含 4 个元素的 SeqList 中，length 应等于 100。',
      a: false,
      why: 'length 记录当前实际元素个数，此时是 4。100 是容量。',
    },
    {
      type: 'judge',
      l: 2,
      q: '对尚有空间的长度为 n 的顺序表，在第 n+1 位插入不必移动任何旧元素。',
      a: true,
      why: '末尾追加时目标下标为 n，循环初值 n−1 已小于 n。',
    },
    {
      type: 'judge',
      l: 4,
      q: '带头结点的单链表已经清空，仍可以保留原头结点。',
      a: true,
      why: '清空只需释放数据结点并重置头结点的 next。销毁才需要释放头结点。',
    },
    {
      type: 'judge',
      l: 5,
      q: '在带头单链表中用 p 作待检查结点的前驱。每次删除一个值为 5 的结点后都应立即执行 p = p->next，以免死循环。',
      a: false,
      why: '删除时 p->next 已换成下一个待检查结点。若再让 p 前进，会漏掉连续出现的 5。',
      featured: true,
    },
    {
      type: 'judge',
      l: 6,
      q: '带头结点 L 的单循环链表为空时有 L->next == L，从首元结点开始遍历应以 p == L 为结束标志。',
      a: true,
      why: '尾结点会指回 L，环上没有终止用的 NULL。空表时一次也不进入循环。',
      featured: true,
    },
    {
      type: 'judge',
      l: 9,
      q: '对没有头结点的普通单链表，快慢指针第一次在环中相遇的位置一定是入环点。',
      a: false,
      why: '第一次相遇只证明存在环。还要将其中一个指针移回表首，再同速行进定位入口。',
    },
    {
      type: 'code',
      l: 2,
      q: '定义容量为 100 的整型顺序表 SeqList，含 data 和 length。写 int insertion(SeqList *L, int pos, ElemType e)，在第 pos 位插入 e。位序从 1 开始，满表或位置非法返回 0，成功返回 1。',
      a: '#define MAXSIZE 100\ntypedef int ElemType;\ntypedef struct {\n    ElemType data[MAXSIZE];\n    int length;\n} SeqList;\n\nint insertion(SeqList *L, int pos, ElemType e) {\n    if (pos < 1 || pos > L->length + 1) return 0;\n    if (L->length == MAXSIZE) return 0;\n    for (int j = L->length - 1; j >= pos - 1; --j)\n        L->data[j + 1] = L->data[j];\n    L->data[pos - 1] = e;\n    ++L->length;\n    return 1;\n}',
      pseudo:
        '若 pos 不在 1 到表长 + 1 之间或表已满，返回失败\n从末元素到第 pos 个元素，依次向右移动一格\n把 e 写入下标 pos − 1 的位置\n表长加 1，返回成功',
      checks: [
        '结构体含数组、实际长度，函数通过指针修改原表',
        '检查表满及 1 ≤ pos ≤ length+1',
        '从下标 length−1 到 pos−1 倒序右移',
        '写入 data[pos−1]，更新长度并正确返回',
      ],
      why: '倒着搬，未读的元素才不会被覆盖。最坏时间 O(n)，辅助空间 O(1)。',
    },
    {
      type: 'code',
      l: 3,
      q: '给定整型顺序表 A，在原表中删除所有值为 item 的元素，保持其他元素相对次序。时间 O(n)，辅助空间 O(1)。用结构体和指针实现。',
      a: '#define MAXSIZE 100\ntypedef int ElemType;\ntypedef struct {\n    ElemType data[MAXSIZE];\n    int length;\n} SeqList;\n\nvoid deleteItem(SeqList *A, ElemType item) {\n    int k = 0;\n    for (int i = 0; i < A->length; ++i)\n        if (A->data[i] != item)\n            A->data[k++] = A->data[i];\n    A->length = k;\n}',
      pseudo:
        '写下标 k 置 0\n依次读旧表中每个元素 x\n    若 x 不等于 item，把 x 写到下标 k，k 加 1\n表长改为 k',
      checks: [
        '定义顺序表，写下标从 0 开始',
        '扫描完整旧表，只写入保留值',
        '保留原顺序，时间 O(n)、辅助空间 O(1)',
        '更新表长，能处理空表和全部删除',
      ],
      why: '只把保留值压到有效前缀。每个元素最多读一次、写一次。反复逐个删除并左移可能退化为 O(n²)。',
      featured: true,
    },
    {
      type: 'code',
      l: 5,
      q: '带头结点 L 的普通单链表为 L → 2 → 5 → 3 → 5 → 7 → 5 → 9 → NULL。写出通用函数删除所有值为 5 的结点。也要能处理连续的 5，结点由 malloc 分配。',
      a: '#include <stdlib.h>\ntypedef struct LNode {\n    int data;\n    struct LNode *next;\n} LNode;\n\nvoid deleteAll5(LNode *L) {\n    LNode *p = L;\n    while (p->next) {\n        LNode *q = p->next;\n        if (q->data == 5) {\n            p->next = q->next;\n            free(q);\n        } else {\n            p = q;\n        }\n    }\n}',
      pseudo:
        '令 p 指向头结点\n当 p 有后继 q 时反复执行\n    若 q 的值是 5，让 p 跳过 q，释放 q\n    否则让 p 前进到 q',
      checks: [
        '从头结点作前驱开始，检查后继非空',
        '命中时改链并释放原结点',
        '删除时前驱不动，保留时前进',
        '可处理表头连续命中、空表及尾结点',
      ],
      why: '第一次删 5 时，2 的后继改为 3。结果保留 2、3、7、9。时间 O(n)，辅助空间 O(1)。',
      featured: true,
    },
    {
      type: 'code',
      l: 5,
      q: '普通单链表带头结点 L，整数按非递减顺序存放，结点由 malloc 分配。删除所有满足 mink < data < maxk 的结点，保留边界值。请利用有序性。',
      a: '#include <stdlib.h>\ntypedef struct LNode {\n    int data;\n    struct LNode *next;\n} LNode;\n\nvoid deleteRange(LNode *L, int mink, int maxk) {\n    if (mink >= maxk) return;\n    LNode *p = L;\n    while (p->next && p->next->data <= mink)\n        p = p->next;\n    while (p->next && p->next->data < maxk) {\n        LNode *q = p->next;\n        p->next = q->next;\n        free(q);\n    }\n}',
      pseudo:
        '若 mink ≥ maxk，结束\n从头结点出发，越过所有值 ≤ mink 的结点\n只要后继存在且值 < maxk，就摘除并释放它\n遇到第一个值 ≥ maxk 的结点即结束',
      checks: [
        '明确开区间及空区间的处理',
        '跳过所有小于或等于下界的元素',
        '仅删除严格小于上界的剩余前缀',
        '检查空指针，正确改链和释放内存',
      ],
      why: '有序性保证要删的元素连续。到达上界就能停止，最坏时间 O(n)，辅助空间 O(1)。',
      featured: true,
    },
    {
      type: 'code',
      l: 7,
      q: '双向链表 A ⇄ B ⇄ C ⇄ D 中，p 指向 C，已分配的结点 s 存放 X。定义结点结构体并写函数，将 s 插到 p 前，不能丢失任一方向的链接。',
      a: 'typedef struct DNode {\n    char data;\n    struct DNode *prior, *next;\n} DNode;\n\nvoid insertBefore(DNode *p, DNode *s) {\n    s->prior = p->prior;\n    s->next = p;\n    p->prior->next = s;\n    p->prior = s;\n}',
      pseudo: '新结点的前驱设为 B，后继设为 C\n让 B 的后继改指新结点\n让 C 的前驱改指新结点',
      checks: [
        '结点具备 prior 和 next',
        '使 s 指向原前驱和 p',
        '使原前驱的 next 指向 s，p 的 prior 指向 s',
        '修改顺序安全，结果能双向遍历',
      ],
      why: '写完后 B ⇄ X ⇄ C。若没有另存 B，就必须在覆盖 p->prior 前完成 B 的链接。时间、辅助空间均为 O(1)。',
      featured: true,
    },
    {
      type: 'code',
      l: 7,
      q: '已知带头结点的双向循环链表中 p 和它的前驱都是数据结点。写 change(p) 交换这两个相邻结点的位置，不能只交换数据，要求时间 O(1)。',
      a: 'typedef struct DNode {\n    int data;\n    struct DNode *prior, *next;\n} DNode;\n\nvoid change(DNode *p) {\n    DNode *q = p->prior;\n    DNode *a = q->prior, *b = p->next;\n    a->next = p;\n    p->prior = a;\n    p->next = q;\n    q->prior = p;\n    q->next = b;\n    b->prior = q;\n}',
      pseudo:
        '定位 q 为 p 的前驱，a 为 q 的前驱，b 为 p 的后继\n让 a 和 p 双向相连\n让 p 和 q 双向相连\n让 q 和 b 双向相连',
      checks: [
        '保存 q、a、b，避免改链后丢失',
        '正确连接 a 和 p 两个方向',
        '正确连接 p 和 q 两个方向',
        '正确连接 q 和 b 两个方向，无需遍历',
      ],
      why: '局部次序从 a ⇄ q ⇄ p ⇄ b 变为 a ⇄ p ⇄ q ⇄ b。只有两个数据结点时 a 和 b 都是头结点，仍然成立。时间和额外空间均为 O(1)。',
      featured: true,
    },
  ],
};
