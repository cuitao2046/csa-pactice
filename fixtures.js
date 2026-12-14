function bank(n){
let k=2+n%7,s='computer'.slice(0,k),a=k+3
return [
[0,'字符串截取','首尾拼接','给定长度至少为 '+k+' 的字符串，返回前 '+k+' 个字符与最后一个字符的拼接结果。允许重复取字符。','String join(String s)','return s.substring(0, '+k+') + s.substring(s.length()-1);','substring 的结束下标不包含在结果中。','"computer".substring(1, '+k+')',[s.slice(1),s,s.slice(1)+'X','computer'.slice(k)||'空字符串']],
[0,'数值运算','平均分','返回总分 total 除以 '+k+' 的浮点结果，保留小数部分。','double mean(int total)','return (double) total / '+k+';','在除法之前转换类型，避免整数截断。',a+' / '+k+' * '+k,[Math.floor(a/k)*k,a+1,a+2,a+3]],
[1,'循环累加','倍数之和','给定非负整数 n，返回 1 到 n（含）之间所有 '+k+' 的倍数之和。','int sum(int n)','int total = 0;\nfor (int i = '+k+'; i <= n; i += '+k+') total += i;\nreturn total;','检查 n 恰好是倍数时是否计入。','int x = 0;\nfor (int i=1; i<='+k+'; i++) x += i;\n// x 的值为？',[k*(k+1)/2,k*(k-1)/2,0,k+30]],
[1,'布尔表达式','区间判断','判断 x 是否在闭区间 ['+k+', '+a+'] 之外。','boolean outside(int x)','return x < '+k+' || x > '+a+';','区间外只需满足任一条件。','int x = '+k+';\n// 哪个表达式为 true？',['x < '+a,'x > '+k,'x != '+k,'x == '+a]],
[2,'实例变量','积分账户','编写完整的 Score 类。用私有整数保存积分，构造器接收初始积分。每次调用 earn() 增加 '+k+' 分并返回新积分。','class Score','private int points;\npublic Score(int start) { points = start; }\npublic int earn() { points += '+k+'; return points; }','实例变量负责跨调用保存状态。','// 初始 points 为 '+k+'，调用两次 add 后 points 为多少？\npublic void add() { points += 2; }',[k+4,k+2,k,0]],
[2,'构造器','矩形面积','写完整 Box 类。构造器接收整数宽度并保存为私有字段，area() 返回宽度乘以固定高度 '+k+' 的整数结果。','class Box','private int width;\npublic Box(int w) { width = w; }\npublic int area() { return width * '+k+'; }','构造器没有返回类型。注意字段和参数的作用域。','private int x;\npublic Box(int x) { x = x + '+k+'; }\n// new Box(1) 后字段 x 是多少？',[0,1,k,k+1]],
[3,'一维数组','达标计数','给定非空引用的 int 数组 values，统计其中大于或等于 '+k+' 的元素个数。数组长度可以为 0。','int count(int[] values)','int result = 0;\nfor (int v : values) if (v >= '+k+') result++;\nreturn result;','遍历元素值，等于阈值时也要计入。','int[] v = {'+k+', 1, '+a+'};\n// v[v[1]+1] 的值为？',[a,k,1,0]],
[3,'ArrayList','移除低分','就地删除列表中所有小于 '+k+' 的整数。列表和元素均非 null。','void clean(ArrayList<Integer> list)','for (int i=list.size()-1; i>=0; i--)\n    if (list.get(i) < '+k+') list.remove(i);','倒序删除能避免跳过相邻元素。','// list 为 ['+k+', 1, '+a+']\nlist.remove(1);\n// list.get(1) 为？',[a,1,k,0]],
[3,'二维数组','指定列求和','返回矩形数组 grid 第 '+k+' 列（下标 '+(k-1)+'）的元素之和。保证该列存在。','int column(int[][] grid)','int sum = 0;\nfor (int[] row : grid) sum += row['+(k-1)+'];\nreturn sum;','逐行访问，固定列下标。','int[][] g = new int['+a+']['+k+'];\n// g[0].length 为？',[k,a,k*a,0]]
]}
function fixtureStart(t=mode,f=m,j=0){
resetAttempt();mode=t;m=f;n=j;i=t<0?(seed+n)%9:t
;[u,label,title,task,sig,body,tip,code,opts]=bank(seed+n)[i]
answer=String(opts[0])
for(let k=(seed+i+n)%4;k;k--)opts.push(opts.shift())
draft=m?'':'public '+sig+' {\n    \n}'
if(!m)answer='public '+sig+' {\n    '+body.replaceAll('\n','\n    ')+'\n}'
feedback='';done=false;page(0)
}
