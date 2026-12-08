# K14 貴公子 GOHOUBI_REQUEST：迎击战果奖赏请求口上。
#
# 按 CFLAG:A:504（要求奖赏）分档，全部只读，整条链在篇目里。兽名三档
# （1/2/3）是「兽名与前后文同一行」，所以每个候选整句写一条 content，
# 不能拆行（#625）。
#
# 字典分档键：
#   request  CFLAG:504
gohoubi-request:
- if: 'd.request === 0'
  content: %TARGET%提出了想要钱当报酬。
- if: 'd.request >= 1 && d.request <= 3'
  lines:
  - if: 'd.request === 1'
    content: %TARGET%提出了想要和狗进行交配的奖励。
  - if: 'd.request === 2'
    content: %TARGET%提出了想要和猪进行交配的奖励。
  - if: 'd.request === 3'
    content: %TARGET%提出了想要和马进行交配的奖励。
- if: 'd.request === 4'
  content: %TARGET%提出了回来之后想与你接吻的奖励。
- if: 'd.request === 5'
  content: %TARGET%提出了想与你做爱的奖励。
- if: 'd.request === 6'
  content: %TARGET%提出了想要精液的奖励。
- if: 'd.request === 7'
  content: %TARGET%提出了想要海天盛筵的奖励。
- if: 'd.request === 8'
  content: %TARGET%提出了饮用圣水的奖励。
- if: 'd.request === 9'
  content: %TARGET%提出了童贞狩猎的奖励。
