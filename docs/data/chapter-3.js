'use strict';

window.DS ??= [];
window.DS[3] = {
  lessons: [
    {
      title: '栈与出栈顺序',
      text: [
        '栈和队列都是操作受限的线性表。栈只在栈顶插入和删除，后进先出（LIFO）。普通队列从队尾插入、队头删除，先进先出（FIFO）。两者都可采用顺序或链式存储。',
        '判断出栈序列能否实现时，按目标顺序逐个模拟。栈顶正好是想要的元素就弹出，否则按输入顺序压入，直到它成为栈顶。若目标已经入栈却被别的元素压住，就无法取出。',
      ],
      example:
        'A、B、C 按序入栈，允许中途出栈。想先取 C 就必须先压入 A、B、C。弹出 C 后，B 压在 A 上面，不能再先取 A。所以 CAB 不可能，CBA 可以。',
      tip: '只有“全部入栈后才开始出栈”才强制得到完整逆序。按序入栈仍然可以中途出栈。',
    },
    {
      title: '顺序栈和链栈',
      text: [
        '此处顺序栈的 top 指向栈顶元素的下一空位。指针形式下，空栈 top == base，长度 top−base。改用数组下标时，空栈 top = 0，入栈写 data[top++]，出栈读 data[--top]。',
        '链栈常省去头结点，栈顶指向第一个数据结点。进栈就是头插，出栈就是删除首结点。取栈顶只读取数据，出栈还要修改栈顶和释放被删结点。',
      ],
      example:
        '按下一空位约定，先压入 20，再压入 40，此时 top = 2。查看栈顶读 data[1]，top 仍为 2。执行出栈则先让 top 变为 1，再读 data[1]。',
      tip: '先看 top 指的是现有元素还是下一空位。若它指当前栈顶元素，空栈通常用 −1，此时入栈要先加再写。',
      code: '#define M 100\ntypedef struct {\n    int data[M], top;\n} Stack;\n\nint push(Stack *s, int x) {\n    if (s->top == M) return 0;\n    s->data[s->top++] = x;\n    return 1;\n}\nint pop(Stack *s, int *x) {\n    if (s->top == 0) return 0;\n    *x = s->data[--s->top];\n    return 1;\n}',
      pseudo:
        '初始化 top 为 0\n进栈时若未满，在 top 处写入，top 加 1\n出栈时若非空，top 减 1，读 top 处的元素',
    },
    {
      title: '两栈共享一个数组',
      text: [
        '双栈共用 V[0…m−1]。两个 top 都指当前栈顶元素，空栈位置分别在数组外的 −1 和 m。0 号栈向右长，1 号栈向左长。',
        '两个栈之间的空位数是 top[1]−top[0]−1。只要仍有空位，任一栈都能使用。两顶相邻时就满了，统一判满条件为 top[0]+1 == top[1]。',
      ],
      example:
        'm = 6，0 号栈已有两个元素，1 号栈已有三个元素。此时 top[0] = 1，top[1] = 3，只剩下标 2 可写。若 1 号栈再压一个元素，其栈顶先减到 2，再写入。',
      tip: '1 号栈入栈时先减下标，出栈时先取值再加下标。若等到两个栈顶相等才判满，就已经覆盖数据了。',
      code: '#include <stdlib.h>\ntypedef struct {\n    int top[2], bot[2];\n    int *V;\n    int m;\n} DblStack;\n\nint init(DblStack *s, int m) {\n    if (m <= 0) return 0;\n    s->V = malloc((size_t)m * sizeof *s->V);\n    if (!s->V) return 0;\n    s->m = m;\n    s->top[0] = s->bot[0] = -1;\n    s->top[1] = s->bot[1] = m;\n    return 1;\n}\n\nint empty(const DblStack *s, int i) {\n    return s->top[i] == s->bot[i];\n}\nint full(const DblStack *s) {\n    return s->top[0] + 1 == s->top[1];\n}\nint push(DblStack *s, int i, int x) {\n    if (i < 0 || i > 1 || full(s)) return 0;\n    if (i == 0) s->V[++s->top[0]] = x;\n    else s->V[--s->top[1]] = x;\n    return 1;\n}\nint pop(DblStack *s, int i, int *x) {\n    if (i < 0 || i > 1 || empty(s, i)) return 0;\n    if (i == 0) *x = s->V[s->top[0]--];\n    else *x = s->V[s->top[1]++];\n    return 1;\n}\n// 使用结束后，由调用者释放 s->V。',
      pseudo:
        '初始化两个栈顶为 −1、m，记录各自的空栈位置\n判空时检查对应栈顶是否回到初始位置\n两顶相邻则满，否则入栈时栈顶向中间走一步再写入\n出栈先判空，取出栈顶元素，再向数组外侧退一步',
    },
    {
      title: '用栈判断回文和括号匹配',
      text: [
        '回文的后半段恰好是前半段的逆序。把前 ⌊n/2⌋ 个字符压入栈，再从下标 ⌈n/2⌉ 开始逐个比较栈顶。长度为奇数时中间的字符不用比较。',
        '括号匹配时，遇到左括号就入栈。遇到右括号时，检查栈非空且栈顶正好是对应类型的左括号，再将它弹出。扫描结束时还要检查栈空。',
      ],
      example:
        'abdba 长度为 5，只压 a、b，跳过下标 2 的 d。下标 3 的 b、下标 4 的 a 依次和栈顶一致。对 ([)]，读到 ) 时栈顶是 [，此时就能判定不匹配。',
      tip: '左、右括号数量相等也会出现错误嵌套。只用一个总计数器不能检查多类括号的嵌套顺序。',
    },
    {
      title: '递归调用与工作栈',
      text: [
        '每层调用会保留参数、局部变量和返回位置。最后调用的函数最先返回。写递归时，先找可以直接求值的边界，再说明子问题为什么一定会到达边界。',
        '汉诺塔搬 n 个盘，先搬上面 n−1 个盘，再搬最大的盘，最后搬回 n−1 个盘。T(1)=1，T(n)=2T(n−1)+1，合计 2ⁿ−1 步。递归同时压栈的最大层数为 n。',
      ],
      example:
        'Ackermann 函数记为 A。A(0,n)=n+1，A(m,0)=A(m−1,1)，其他情况先求内层 A(m,n−1)，再把结果交给 A(m−1, · )。由 A(1,n)=n+2 可得 A(2,0)=3，A(2,1)=A(1,3)=5。',
      tip: '递归树的结点总数和最大深度要分开计算。前者与总调用次数有关，后者决定调用栈同时保留几层。',
      code: 'int ack(int m, int n) {\n    if (m == 0) return n + 1;\n    if (n == 0) return ack(m - 1, 1);\n    return ack(m - 1, ack(m, n - 1));\n}',
      pseudo:
        '若 m 为 0，返回 n + 1\n否则若 n 为 0，返回 A(m−1, 1)\n先求 t = A(m, n−1)\n返回 A(m−1, t)',
    },
    {
      title: '循环队列与取模',
      text: [
        '普通数组队列可能出现队尾走到数组尽头、队头前面还有空位的“假溢出”。用 (下标+1) % M 可以从数组末端绕回下标 0。',
        '约定 front 指向队头元素，rear 指向队尾元素的下一格。牺牲一格时，front == rear 为空，(rear+1)%M == front 为满，队长是 (rear−front+M)%M。',
      ],
      example:
        'M = 8，front = 6，rear = 2。有效元素依次在下标 6、7、0、1，队长 (2−6+8)%8 = 4。下一次入队写入下标 2，然后 rear 变为 3。',
      tip: 'M 是数组的总长度。预留一格时最多存 M−1 个元素，但所有取模运算依然对 M 取模。',
      code: '#define M 100\ntypedef struct {\n    int data[M];\n    int front, rear;\n} Queue;\n\nint enqueue(Queue *q, int x) {\n    if ((q->rear + 1) % M == q->front) return 0;\n    q->data[q->rear] = x;\n    q->rear = (q->rear + 1) % M;\n    return 1;\n}\nint dequeue(Queue *q, int *x) {\n    if (q->front == q->rear) return 0;\n    *x = q->data[q->front];\n    q->front = (q->front + 1) % M;\n    return 1;\n}',
      pseudo:
        '初始化 front = rear = 0\n入队先判满，写 rear 所指位置，再让 rear 循环前进\n出队先判空，读 front 所指位置，再让 front 循环前进',
    },
    {
      title: '用 tag 判空满与双端队列',
      text: [
        '若想用满 M 格，可在循环队列中另存 tag。初始为 0，成功入队后设为 1，成功出队后设为 0。只有当 front == rear 时才看 tag，此时 0 表示空，1 表示满。',
        '双端队列的两端都允许插入、删除。若 front 指向首元素，rear 指向下一空位，队头插入要先让 front 后退，队尾删除要先让 rear 后退。后退一格写作 (i−1+M)%M。',
      ],
      example:
        '用预留一格的双端队列，M = 8，front = 0，rear = 3。队头插入 9 时先把 front 改为 7，再写 data[7]。从队尾删除时，rear 先从 3 退到 2，再读 data[2]。',
      tip: 'tag 判满和预留一格判满属于两套约定。tag 方案下指针相等可能表示队长 M，直接套用普通长度公式会把满队误算成 0。',
    },
    {
      title: '带头结点的链队',
      text: [
        '链队用 front 指向头结点，rear 指向最后一个数据结点。初始化时两个指针都指向同一个头结点。队头元素存放在 front->next 中。',
        '入队时把新结点接到 rear 后面，再更新 rear。出队时摘下 front 的直接后继。若被删的恰好就是 rear，还要将 rear 重新指向头结点，最后释放被删结点。',
      ],
      example:
        '链队 H → 12 → NULL 中，front 指向 H，rear 指向 12。删除 12 之后，H->next 变成 NULL，rear 回到 H。下一次入队仍可正常使用 rear->next。',
      tip: '删掉最后一个元素后如果 rear 仍指向已释放的结点，下一次入队就可能非法访问内存。',
      code: '#include <stdlib.h>\ntypedef struct Node {\n    int data;\n    struct Node *next;\n} Node;\ntypedef struct {\n    Node *front, *rear;\n} LinkQueue;\n\nint dequeue(LinkQueue *q, int *x) {\n    if (q->front == q->rear) return 0;\n    Node *p = q->front->next;\n    *x = p->data;\n    q->front->next = p->next;\n    if (p == q->rear) q->rear = q->front;\n    free(p);\n    return 1;\n}',
      pseudo:
        '若两指针相同，返回失败\n暂存首个数据结点及其值，摘下该结点\n若它原本是队尾，把队尾指回头结点\n释放结点，返回成功',
    },
    {
      title: '栈与队列的互相实现',
      text: [
        '用两个栈模拟队列时，输入栈接收入队元素，输出栈负责出队。只有输出栈为空时才把输入栈中的元素全部倒入输出栈。每个元素最多转移一次，每次操作均摊 O(1)。',
        '用两个队列模拟栈时，可把元素都加入当前队列。出栈时将前 n−1 个元素按顺序移到备用队列，留下最后入队的元素作为栈顶。取出它后交换两队职责。',
      ],
      example:
        '将队列 (1,2,3,4,5) 的前 3 个元素逆序。先将 1、2、3 依次出队入栈，再弹出并追加到队尾，得到 (4,5,3,2,1)。把前两个元素依次出队再入队，得到 (3,2,1,4,5)。',
      tip: '逆序前 k 个元素后，最后还需轮转原来的 n−k 个元素。提前存好原队长 n，避免循环次数随队列变化。',
    },
    {
      title: '进制转换与表达式求值',
      text: [
        '十进制正整数转 d 进制时，反复除以 d 并把余数入栈，商为零后依次出栈。中缀表达式转后缀时，操作数直接输出，运算符等待出栈。遇到左结合运算符，先弹出当前括号内优先级不低于它的运算符。',
        '遇左括号入栈，遇右括号依次弹出并输出，直到配对的左括号，两括号本身不输出。扫描结束后清空运算符栈。计算后缀表达式时，读到运算符先弹右操作数，再弹左操作数，把结果压回去。',
      ],
      example:
        '13 除以 2 的余数依次为 1、0、1、1，反向得到 1101。中缀 3*(7−2) 对应后缀 3 7 2 − *。遇到减号先弹出 2 再弹出 7，计算 7−2=5，最后算出 15。',
      tip: '减法、除法要特别留意左右顺序。后缀式只需操作数栈，中缀式直接求值时还要管理运算符的优先级。',
    },
  ],
  questions: [
    {
      type: 'choice',
      l: 0,
      q: 'A、B、C 依次入同一个栈，中途可随时出栈。哪个出栈序列无法实现？',
      opts: ['ABC', 'BAC', 'CAB', 'CBA'],
      a: 2,
      why: 'C 第一个出栈意味着 A 和 B 仍在栈里。此时 B 在 A 上面，必须先取 B。',
    },
    {
      type: 'choice',
      l: 1,
      q: '顺序栈初始 top = 0，top 是下一空位的下标。已知栈非空，哪条语句能正确出栈并取值？',
      opts: ['x = data[--top]', 'x = data[top--]', 'x = data[++top]', 'x = data[top]'],
      a: 0,
      why: '有效栈顶在 top−1。先减一再读取，既取对了元素又更新了栈顶位置。',
    },
    {
      type: 'choice',
      l: 2,
      q: '两栈共享 V[m]，top[0] 初值为 −1，top[1] 初值为 m，两个栈向中间增长。共享数组的判满条件为？',
      opts: ['top[0] == top[1]', 'top[0]+1 == top[1]', 'top[0]+top[1] == m', 'top[0] == m/2'],
      a: 1,
      why: '两个栈顶都指向已占用的元素，之间恰好没有空位时两个下标相差 1。',
      featured: true,
    },
    {
      type: 'choice',
      l: 3,
      q: '用栈判断字符串 abdba 是否回文，将前一半字符压栈。若数组从 0 开始编号，后半段的第一个比较字符下标是？',
      opts: ['0', '1', '2', '3'],
      a: 3,
      why: '下标 0、1 压入栈，跳过正中间下标 2，从下标 3 的 b 开始比较。',
      featured: true,
    },
    {
      type: 'choice',
      l: 4,
      q: '汉诺塔问题中，按每次只移一个盘、大盘不能压小盘的规则，将 5 个盘从 A 移到 C，共有 3 根柱子。最少移动几次？',
      opts: ['10', '16', '31', '32'],
      a: 2,
      why: 'T(n)=2T(n−1)+1，T(1)=1。最少移动 2⁵−1=31 次。',
    },
    {
      type: 'choice',
      l: 5,
      q: '数组长度为 10 的循环队列预留一格。front 指向队头，rear 指向队尾下一格。front = 7，rear = 3，当前元素个数是？',
      opts: ['4', '6', '7', '9'],
      a: 1,
      why: '有效位置为 7、8、9、0、1、2。长度为 (3−7+10)%10 = 6。',
    },
    {
      type: 'choice',
      l: 6,
      q: '采用 tag 方案，初始 tag = 0，成功入队后设 1，成功出队后设 0。下列哪种状态一定表示队满？',
      opts: [
        'front == rear 且 tag == 1',
        'front == rear 且 tag == 0',
        'front != rear 且 tag == 1',
        'tag == 1',
      ],
      a: 0,
      why: '只有两指针重合时才需用 tag 区分满和空。最近一次操作是入队且指针重合才表示满。',
      featured: true,
    },
    {
      type: 'choice',
      l: 7,
      q: '带头结点的链队中，front 指向头结点，rear 指向尾结点。删除唯一的数据结点后，应如何处理 rear？',
      opts: ['仍指向被删结点', '令 rear = NULL', '令 rear = front->next', '令 rear = front'],
      a: 3,
      why: '头结点始终保留。队列重新变空，需要让队尾与队头指向同一头结点。',
    },
    {
      type: 'choice',
      l: 8,
      q: '用两个栈模拟队列。输出栈 B 从栈顶到栈底为 1、2，输入栈 A 从栈顶到栈底为 4、3。现在执行一次出队，正确的操作是？',
      opts: ['弹出 A 的 4', '把 A 全倒入 B，再弹出 B', '直接弹出 B 的 1', '把 B 全倒入 A，再弹出 A'],
      a: 2,
      why: 'B 非空时，B 的元素都早于 A 的元素到达。此时倒栈会让新元素抢到旧元素前面。',
      featured: true,
    },
    {
      type: 'choice',
      l: 9,
      q: '中缀表达式 a+b*c−(d+e) 对应的后缀表达式是？',
      opts: ['ab+c*de+−', 'abc*+de+−', 'abc*de++−', '+a*bc−+de'],
      a: 1,
      why: '先得到 b c *，再与 a 做加法。括号部分是 d e +，最后把两部分相减。',
    },
    {
      type: 'blank',
      l: 0,
      q: '空队列依次执行入队 8、入队 3、出队、入队 6、出队。最后一次出队取出的值为 ____。',
      a: ['3'],
      why: '队列先进先出，第一次出 8，第二次出 3，队列里还剩 6。',
    },
    {
      type: 'blank',
      l: 2,
      q: '0 号栈自左向右、1 号栈自右向左共享一个数组。栈顶下标分别是 3 和 8，均指向已占用的位置。还可存放 ____ 个元素。',
      a: ['4'],
      why: '两顶之间还有下标 4、5、6、7，空位数是 8−3−1。',
      featured: true,
    },
    {
      type: 'blank',
      l: 4,
      q: 'A(0,n) = n+1。m > 0 时，A(m,0) = A(m−1,1)，n > 0 时 A(m,n) = A(m−1,A(m,n−1))。A(2,1) 的值为 ____。',
      a: ['5'],
      why: '由 A(1,0)=2 及 A(1,n)=A(1,n−1)+1，可知 A(1,n)=n+2。A(2,0)=A(1,1)=3，A(2,1)=A(1,3)=5。',
      featured: true,
    },
    {
      type: 'blank',
      l: 5,
      q: '预留一格的循环队列使用数组 data[16]。队列最多同时容纳 ____ 个元素。',
      a: ['15'],
      why: '实际容量比数组长度少一格，16−1 = 15。',
    },
    {
      type: 'blank',
      l: 6,
      q: '长度为 8 的循环双端队列非空，rear 指向队尾元素的下一格。若 rear = 0，从队尾删一个元素后，rear 变为 ____。',
      a: ['7'],
      why: '先后退一格到实际队尾，下标 (0−1+8)%8 = 7。',
      featured: true,
    },
    {
      type: 'blank',
      l: 8,
      q: '队列从头到尾为 1、2、3、4、5。将前 3 个元素逆序，其他元素次序不变，得到 ____（按队头到队尾连续写 5 个数字）。',
      a: ['32145', '3 2 1 4 5', '3,2,1,4,5', '3、2、1、4、5'],
      why: '前 3 个逆序为 3、2、1，后面的 4、5 仍按原次序排列。',
      featured: true,
    },
    {
      type: 'blank',
      l: 9,
      q: '后缀表达式 8 2 3 + − 4 * 的值为 ____。',
      a: ['12'],
      why: '先算 2+3=5，然后算 8−5=3，最后 3×4=12。',
    },
    {
      type: 'blank',
      l: 9,
      q: '将十进制正整数 19 按“除以 2，倒取余”转换成二进制，结果为 ____（不写前导零）。',
      a: ['10011'],
      why: '余数依次为 1、1、0、0、1，逆序得到 10011。',
    },
    {
      type: 'judge',
      l: 0,
      q: '栈和队列都是线性表，它们对允许插入和删除的位置作了不同限制。',
      a: true,
      why: '栈只在同一端增删，普通队列在不同端进行插入和删除。',
    },
    {
      type: 'judge',
      l: 1,
      q: '不带头结点的链栈中，栈顶指针指向首元结点。出栈时必须从表头遍历到表尾。',
      a: false,
      why: '摘下第一个结点并更新栈顶指针即可，操作时间为 O(1)。',
    },
    {
      type: 'judge',
      l: 3,
      q: '字符串 ([)] 中每种左右括号数量都相等，所以它的括号匹配。',
      a: false,
      why: '右圆括号到来时，最近一个未匹配的左括号是 [，类型不一致。',
      featured: true,
    },
    {
      type: 'judge',
      l: 4,
      q: '递归函数返回时，需要先恢复最近一次尚未完成的调用现场。',
      a: true,
      why: '调用记录按后进先出顺序保存，返回时先恢复上一层。',
    },
    {
      type: 'judge',
      l: 5,
      q: '使用预留一格的循环队列时，对长度为 M 的数组，应当让 rear 按 (rear+1)%(M−1) 前进。',
      a: false,
      why: '预留空位也会随操作移动。所有 M 个下标都可能被访问，指针应对 M 取模。',
    },
    {
      type: 'judge',
      l: 6,
      q: '采用 tag 区分空满的循环队列，数组长度为 M，允许使用全部 M 个位置。',
      a: true,
      why: '队空和队满都可能使 front 与 rear 相等，tag 负责区分这两种状态，因此不需要牺牲一格。',
      featured: true,
    },
    {
      type: 'judge',
      l: 8,
      q: '用输入栈和输出栈实现队列，只在输出栈为空时整批转移元素。出队操作的最坏时间复杂度是 O(1)。',
      a: false,
      why: '一次出队可能触发 n 个元素的转移，最坏 O(n)。分摊到所有操作后平均每次才是常数时间。',
      featured: true,
    },
    {
      type: 'judge',
      l: 9,
      q: '从左向右计算后缀表达式时，遇到二元减号，先弹出的数是减数，后弹出的是被减数。',
      a: true,
      why: '后缀 a b − 先压 a 再压 b，因此先弹出的 b 在减号右边，结果是 a−b。',
    },
    {
      type: 'code',
      l: 2,
      q: '用结构体 DblStack 表示共享数组 V[m] 的两个整数栈。0 号栈空时 top[0] = −1，1 号栈空时 top[1] = m。写初始化、判空、判满、进栈和出栈。栈编号限 0 或 1。',
      a: '#include <stdlib.h>\ntypedef struct {\n    int top[2], bot[2];\n    int *V;\n    int m;\n} DblStack;\n\nint init(DblStack *s, int m) {\n    if (m <= 0) return 0;\n    s->V = malloc((size_t)m * sizeof *s->V);\n    if (!s->V) return 0;\n    s->m = m;\n    s->top[0] = s->bot[0] = -1;\n    s->top[1] = s->bot[1] = m;\n    return 1;\n}\n\nint empty(const DblStack *s, int i) {\n    return s->top[i] == s->bot[i];\n}\nint full(const DblStack *s) {\n    return s->top[0] + 1 == s->top[1];\n}\nint push(DblStack *s, int i, int x) {\n    if (i < 0 || i > 1 || full(s)) return 0;\n    if (i == 0) s->V[++s->top[0]] = x;\n    else s->V[--s->top[1]] = x;\n    return 1;\n}\nint pop(DblStack *s, int i, int *x) {\n    if (i < 0 || i > 1 || empty(s, i)) return 0;\n    if (i == 0) *x = s->V[s->top[0]--];\n    else *x = s->V[s->top[1]++];\n    return 1;\n}\n// 使用结束后，由调用者释放 s->V。',
      pseudo:
        '初始化两个栈顶为 −1、m，记录各自的空栈位置\n判空时检查对应栈顶是否回到初始位置\n两顶相邻则满，否则入栈时栈顶向中间走一步再写入\n出栈先判空，取出栈顶元素，再向数组外侧退一步',
      checks: [
        '为 m 个元素分配空间，设置两个初始栈顶',
        '按编号判空，两个栈顶相邻时判满',
        '进栈前检查满，按相反方向先移再写',
        '出栈前检查空，先读再退，正确返回元素',
      ],
      why: '两栈共用所有剩余空位。进出栈和判空、判满都只需 O(1) 时间，共用数组占 O(m) 空间。',
      featured: true,
    },
    {
      type: 'code',
      l: 3,
      q: '用栈判断给定字符串是否回文，只将前一半字符入栈。长度 n 已知，0 ≤ n ≤ 1000，字符从下标 0 开始。abba 和 abdba 应返回 1，good 返回 0。',
      a: 'typedef struct {\n    char data[500];\n    int top;\n} CharStack;\n\nint palindrome(const char s[], int n) {\n    CharStack st;\n    st.top = 0;\n    for (int i = 0; i < n / 2; ++i)\n        st.data[st.top++] = s[i];\n    for (int i = (n + 1) / 2; i < n; ++i)\n        if (st.data[--st.top] != s[i]) return 0;\n    return 1;\n}',
      pseudo:
        '将前 ⌊n/2⌋ 个字符依次入栈\n从下标 ⌈n/2⌉ 开始扫描后半段\n    若当前字符和弹出的栈顶字符不同，返回假\n全部相同，返回真',
      checks: [
        '创建字符栈并初始化',
        '仅将前半段入栈',
        '奇数长度跳过中间字符',
        '依次弹出比较，正确处理空串和单字符',
      ],
      why: '栈自动把前半段逆序。时间 O(n)，实际最多压入 ⌊n/2⌋ 个字符。',
      featured: true,
    },
    {
      type: 'code',
      l: 3,
      q: '字符串只含圆括号、方括号和花括号，长度不超过 1000。利用栈检查括号匹配，匹配返回 1，否则返回 0。空串视为匹配。',
      a: "typedef struct {\n    char a[1000];\n    int top;\n} Stack;\n\nint matched(const char *s) {\n    Stack st;\n    st.top = 0;\n    for (; *s; ++s) {\n        char c = *s;\n        if (c == '(' || c == '[' || c == '{') {\n            st.a[st.top++] = c;\n        } else {\n            if (!st.top) return 0;\n            char t = st.a[--st.top];\n            if ((c == ')' && t != '(') ||\n                (c == ']' && t != '[') ||\n                (c == '}' && t != '{')) return 0;\n        }\n    }\n    return st.top == 0;\n}",
      pseudo:
        '从左向右扫描，左括号直接入栈\n遇右括号时，若栈空则失败\n弹出一个左括号，若种类不同则失败\n扫描结束，仅在栈空时成功',
      checks: [
        '左括号按顺序压栈',
        '遇右括号先检查栈空',
        '按三种类型检查配对，拒绝交叉嵌套',
        '全部扫描后检查无残余左括号',
      ],
      why: '最内层左括号必须最先配对。每个字符最多进出栈各一次，时间 O(n)，最坏需要 n 个栈位。',
      featured: true,
    },
    {
      type: 'code',
      l: 4,
      q: '对非负 m 和 n，A(0,n)=n+1。m>0 时 A(m,0)=A(m−1,1)，若 n>0 则 A(m,n)=A(m−1,A(m,n−1))。写递归和显式栈非递归算法。仅处理很小的输入，假设整数和 10000 个栈位足够。',
      a: 'int ack(int m, int n) {\n    if (m == 0) return n + 1;\n    if (n == 0) return ack(m - 1, 1);\n    return ack(m - 1, ack(m, n - 1));\n}\n\ntypedef struct {\n    int data[10000], top;\n} Stack;\n\nint ackLoop(int m, int n) {\n    Stack s;\n    s.top = 0;\n    s.data[s.top++] = m;\n    while (s.top) {\n        m = s.data[--s.top];\n        if (!m) ++n;\n        else if (!n) {\n            n = 1;\n            s.data[s.top++] = m - 1;\n        } else {\n            s.data[s.top++] = m - 1;\n            s.data[s.top++] = m;\n            --n;\n        }\n    }\n    return n;\n}',
      pseudo:
        '递归版按定义，嵌套分支先算内层\n非递归版先把 m 入栈，循环弹出 m\n    m=0 时 n 加 1\n    否则若 n=0，令 n 为 1，压入 m−1\n    否则先压 m−1，再压 m，令 n 减 1\n栈空后返回 n',
      checks: [
        '递归版处理两个边界及嵌套调用',
        '非递归版用 n 传递结果，栈保留待算的 m',
        '正确模拟 m=0 和 n=0 两个分支',
        '一般分支先压外层再压内层，栈空返回 n',
      ],
      why: 'A(2,1) 的结果为 5。若按递归调用总数 T 和最大待处理栈深 D 计，时间 O(T)，工作栈需要 O(D) 个位置。函数增长极快，只宜用小输入演算。',
      featured: true,
    },
    {
      type: 'code',
      l: 4,
      q: 'f 指向一个非空普通单链表的首个整数数据结点。用递归求最大值、结点个数和算术平均值。可用结构体一次返回统计量，假设计数和总和不溢出。',
      a: 'typedef struct Node {\n    int data;\n    struct Node *next;\n} Node;\ntypedef struct {\n    int max, count;\n    long long sum;\n} Stats;\n\nStats collect(const Node *f) {\n    if (!f->next)\n        return (Stats){f->data, 1, f->data};\n    Stats r = collect(f->next);\n    if (f->data > r.max) r.max = f->data;\n    r.count++;\n    r.sum += f->data;\n    return r;\n}\ndouble mean(Stats r) {\n    return (double)r.sum / r.count;\n}',
      pseudo:
        '到最后一个结点时返回（当前值，1，当前值）\n递归取得后续链表的最大值、个数、总和\n把当前值并入最大值和总和，计数加 1，返回统计量\n用总和除以个数，保留小数',
      checks: [
        '使用最后一个数据结点作为递归边界',
        '递归处理后续链表，正确更新最大值',
        '正确统计个数与总和',
        '用浮点除法求均值，能处理全为负数的情况',
      ],
      why: '一次递归遍历即可同时统计三项，时间 O(n)，调用栈 O(n)。在全负数的链表中，最大值不能从 0 开始。',
      featured: true,
    },
    {
      type: 'code',
      l: 6,
      q: '用数组 Q[M] 实现循环队列，front 指向队头，rear 指向队尾下一位置。增加 tag 区分空满，要求可用全部 M 格。写初始化、入队和出队，成功返回 1，失败返回 0。',
      a: '#define M 100\ntypedef struct {\n    int data[M];\n    int front, rear, tag;\n} Queue;\n\nvoid init(Queue *q) {\n    q->front = q->rear = q->tag = 0;\n}\nint enqueue(Queue *q, int x) {\n    if (q->front == q->rear && q->tag == 1) return 0;\n    q->data[q->rear] = x;\n    q->rear = (q->rear + 1) % M;\n    q->tag = 1;\n    return 1;\n}\nint dequeue(Queue *q, int *x) {\n    if (q->front == q->rear && q->tag == 0) return 0;\n    *x = q->data[q->front];\n    q->front = (q->front + 1) % M;\n    q->tag = 0;\n    return 1;\n}',
      pseudo:
        '初始两指针和 tag 都为 0\n入队时若指针相等且 tag=1，失败\n否则写入队尾，rear 循环前进，tag 设为 1\n出队时若指针相等且 tag=0，失败\n否则取队头，front 循环前进，tag 设为 0',
      checks: [
        '初始化指针和 tag',
        '入队前判满，出队前判空，两处都判断指针是否相等',
        '读写顺序与取模更新正确',
        '仅成功操作后更新 tag，正确返回结果',
      ],
      why: '依靠最近一次成功操作来区分指针重合的两种含义。每次入队、出队时间 O(1)，只多存一个标志。',
      featured: true,
    },
    {
      type: 'code',
      l: 6,
      q: '实现循环双端队列。数组长度 M，预留一格，front 指队头元素，rear 指队尾下一格。初始 front = rear = 0。写出从队头和队尾分别插入、删除的四个函数，成功返回 1，失败返回 0。',
      a: '#define M 100\ntypedef struct {\n    int data[M];\n    int front, rear;\n} Queue;\n\nint enqueue(Queue *q, int x) {\n    if ((q->rear + 1) % M == q->front) return 0;\n    q->data[q->rear] = x;\n    q->rear = (q->rear + 1) % M;\n    return 1;\n}\nint dequeue(Queue *q, int *x) {\n    if (q->front == q->rear) return 0;\n    *x = q->data[q->front];\n    q->front = (q->front + 1) % M;\n    return 1;\n}\n\nint pushFront(Queue *q, int x) {\n    if ((q->rear + 1) % M == q->front) return 0;\n    q->front = (q->front - 1 + M) % M;\n    q->data[q->front] = x;\n    return 1;\n}\nint popBack(Queue *q, int *x) {\n    if (q->front == q->rear) return 0;\n    q->rear = (q->rear - 1 + M) % M;\n    *x = q->data[q->rear];\n    return 1;\n}',
      pseudo:
        '插入前检查满，删除前检查空\n尾插需先写后前进，头删需先读后前进\n头插先让 front 退一格，再写该位置\n尾删先让 rear 退一格，再取该位置\n前进和后退都用模 M 循环处理',
      checks: [
        '四个操作都有正确的空满判断',
        '队尾插入、队头删除读写后移动指针',
        '队头插入先退 front 再写',
        '队尾删除先退 rear 再读，处理下标 0 回绕',
      ],
      why: 'front 指实际元素，rear 指空位。逆向操作都要先退一步。四个函数各只需 O(1) 时间和额外空间。',
      featured: true,
    },
    {
      type: 'code',
      l: 8,
      q: '只用两个顺序栈实现先进先出的整数队列，队列总容量为 100。写初始化、入队、出队，失败返回 0，成功返回 1。要求避免反复转移旧元素。',
      a: '#define M 100\ntypedef struct {\n    int in[M], out[M];\n    int i, j;\n} TwoStackQueue;\n\nvoid init(TwoStackQueue *q) {\n    q->i = q->j = 0;\n}\nint enqueue(TwoStackQueue *q, int x) {\n    if (q->i + q->j == M) return 0;\n    q->in[q->i++] = x;\n    return 1;\n}\nint dequeue(TwoStackQueue *q, int *x) {\n    if (!q->j)\n        while (q->i)\n            q->out[q->j++] = q->in[--q->i];\n    if (!q->j) return 0;\n    *x = q->out[--q->j];\n    return 1;\n}',
      pseudo:
        '两个栈初始化为空\n入队时检查总数是否达到容量，未满就压入输入栈\n出队时若输出栈为空，将输入栈全部倒入输出栈\n若输出栈仍空，返回失败；否则弹出其栈顶',
      checks: [
        '设置两个独立栈顶并初始化',
        '入队检查总容量，只压输入栈',
        '仅在输出栈空时整批转移',
        '出队正确判空并弹出最早元素',
      ],
      why: '一次倒栈把最早入队的元素送到输出栈顶部。最坏一次出队 O(n)，每个元素只转移一次，均摊每次操作 O(1)。',
      featured: true,
    },
    {
      type: 'code',
      l: 8,
      q: '只用两个循环队列实现一个后进先出的整数栈，写初始化、入栈、出栈。队列数组各长 100，均预留一格。可以在出栈时搬移元素，交换角色时请避免复制整个数组。',
      a: '#define M 100\ntypedef struct {\n    int data[M];\n    int front, rear;\n} Queue;\n\nint enqueue(Queue *q, int x) {\n    if ((q->rear + 1) % M == q->front) return 0;\n    q->data[q->rear] = x;\n    q->rear = (q->rear + 1) % M;\n    return 1;\n}\nint dequeue(Queue *q, int *x) {\n    if (q->front == q->rear) return 0;\n    *x = q->data[q->front];\n    q->front = (q->front + 1) % M;\n    return 1;\n}\n\ntypedef struct {\n    Queue q[2];\n    int active;\n} Stack;\n\nvoid init(Stack *s) {\n    *s = (Stack){0};\n}\nint push(Stack *s, int x) {\n    return enqueue(&s->q[s->active], x);\n}\nint pop(Stack *s, int *x) {\n    Queue *a = &s->q[s->active];\n    Queue *b = &s->q[1 - s->active];\n    if (a->front == a->rear) return 0;\n    while ((a->front + 1) % M != a->rear) {\n        int t;\n        dequeue(a, &t);\n        enqueue(b, t);\n    }\n    dequeue(a, x);\n    s->active = 1 - s->active;\n    return 1;\n}',
      pseudo:
        '初始化两个空队列，0 号作当前队列\n入栈时加入当前队列的队尾\n出栈若为空则失败，否则将前 n−1 项转到备用队列\n取出当前队列仅剩的一项作为栈顶，切换当前队列编号',
      checks: [
        '两个队列初始化为空，明确当前队列',
        '入栈只在当前队尾插入并考虑满队',
        '出栈先判空，按序转移除最后一项之外的元素',
        '返回最后元素并交换队列角色',
      ],
      why: '最后入队的元素正是栈顶。搬移前 n−1 个元素后它才能从队头取出。入栈 O(1)，出栈 O(n)。',
      featured: true,
    },
    {
      type: 'code',
      l: 8,
      q: '队列采用数组长 100、预留一格的循环队列。只用队列的入队、出队、取长度操作和一个辅助栈，将前 k 个整数逆序并保持其余元素次序。若 k 不在 0 到队长之间，返回 0 且不修改队列。',
      a: '#define M 100\ntypedef struct {\n    int data[M];\n    int front, rear;\n} Queue;\n\nint enqueue(Queue *q, int x) {\n    if ((q->rear + 1) % M == q->front) return 0;\n    q->data[q->rear] = x;\n    q->rear = (q->rear + 1) % M;\n    return 1;\n}\nint dequeue(Queue *q, int *x) {\n    if (q->front == q->rear) return 0;\n    *x = q->data[q->front];\n    q->front = (q->front + 1) % M;\n    return 1;\n}\n\nint reverseFirst(Queue *q, int k) {\n    int n = (q->rear - q->front + M) % M;\n    if (k < 0 || k > n) return 0;\n    int stack[M], top = 0, x;\n    for (int i = 0; i < k; ++i) {\n        dequeue(q, &x);\n        stack[top++] = x;\n    }\n    while (top)\n        enqueue(q, stack[--top]);\n    for (int i = 0; i < n - k; ++i) {\n        dequeue(q, &x);\n        enqueue(q, x);\n    }\n    return 1;\n}',
      pseudo:
        '保存原队长 n，若 k 越界则失败\n将前 k 项依次出队并压栈\n把栈中全部元素依次弹出并入队\n将当前队头出队后重新入队，重复 n−k 次',
      checks: [
        '正确求队长并在修改前检查 k',
        '依次取出前 k 个元素入栈',
        '按弹栈顺序将元素全部追加回队列',
        '轮转 n−k 个元素，保留后缀次序',
      ],
      why: '逆序部分追加在原队尾，需将未逆序的部分再移到队尾。时间 O(n)，栈实际使用 k 个位置，示例按队列容量预留数组。',
      featured: true,
    },
  ],
};
