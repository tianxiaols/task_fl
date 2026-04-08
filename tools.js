// ==================== 法律工具功能 ====================

// ==================== 合同风险审查规则库 ====================
const CONTRACT_RISK_RULES = [
    { 
        id: 'penalty', 
        name: '违约金条款', 
        keywords: ['违约金', '违约责任', '赔偿金', '惩罚性'],
        level: 'high', 
        desc: '检查违约金是否过高或模糊',
        suggestion: '• 违约金一般不超过合同标的的30%\n• 明确违约金的计算方式\n• 约定过高可能导致法院调整'
    },
    { 
        id: 'jurisdiction', 
        name: '管辖条款', 
        keywords: ['管辖', '法院', '仲裁委员会', '提起诉讼'],
        level: 'high', 
        desc: '确认管辖地是否公平合理',
        suggestion: '• 注意是否约定由对方所在地法院管辖\n• 仲裁条款需要明确仲裁机构\n• 建议约定原告住所地或合同履行地法院'
    },
    { 
        id: 'ip', 
        name: '知识产权归属', 
        keywords: ['知识产权', '专利', '著作权', '商标', '技术成果', '所有权'],
        level: 'medium', 
        desc: '明确知识产权归属',
        suggestion: '• 明确约定知识产权的归属\n• 注意职务作品、委托作品的特殊规定\n• 约定侵权责任承担'
    },
    { 
        id: 'termination', 
        name: '解除条款', 
        keywords: ['解除', '终止', '解约', '提前终止', '单方解除'],
        level: 'medium', 
        desc: '检查解除条件和程序',
        suggestion: '• 明确解除的条件和程序\n• 约定解除后的清算方式\n• 注意法定解除权的保留'
    },
    { 
        id: 'force-majeure', 
        name: '不可抗力', 
        keywords: ['不可抗力', '自然灾害', '疫情', '政府行为'],
        level: 'low', 
        desc: '是否包含不可抗力条款',
        suggestion: '• 明确不可抗力的范围\n• 约定通知义务和证明责任\n• 约定不可抗力的后果处理'
    },
    { 
        id: 'confidentiality', 
        name: '保密条款', 
        keywords: ['保密', '机密', '商业秘密', '保密义务', '保密期限'],
        level: 'medium', 
        desc: '保密义务是否明确',
        suggestion: '• 明确保密信息的范围\n• 约定保密期限\n• 约定违反保密义务的责任'
    },
    { 
        id: 'payment', 
        name: '付款条款', 
        keywords: ['付款', '支付', '结算', '款项', '付款方式', '付款期限'],
        level: 'high', 
        desc: '付款方式和期限是否明确',
        suggestion: '• 明确付款金额、方式、时间\n• 约定逾期付款的违约责任\n• 注意发票开具与付款的关系'
    },
    { 
        id: 'warranty', 
        name: '保证条款', 
        keywords: ['保证', '担保', '承诺', '保证人', '连带责任'],
        level: 'medium', 
        desc: '保证责任是否清晰',
        suggestion: '• 明确保证方式（一般保证/连带保证）\n• 约定保证期间\n• 注意保证人的资格'
    },
    { 
        id: 'limitation', 
        name: '责任限制', 
        keywords: ['责任限制', '最高赔偿', '限额', '责任上限', '免责'],
        level: 'high', 
        desc: '注意责任限制是否合理',
        suggestion: '• 注意是否排除或限制己方权利\n• 免责条款需要显著提示\n• 格式条款中的免责条款可能无效'
    },
    { 
        id: 'dispute', 
        name: '争议解决', 
        keywords: ['争议', '纠纷', '协商', '调解', '诉讼', '仲裁'],
        level: 'medium', 
        desc: '争议解决方式是否完善',
        suggestion: '• 建议约定协商、调解前置程序\n• 诉讼与仲裁只能选其一\n• 明确送达地址和方式'
    },
    { 
        id: 'quality', 
        name: '质量条款', 
        keywords: ['质量', '验收', '检验', '合格', '标准'],
        level: 'medium', 
        desc: '质量标准和验收程序',
        suggestion: '• 明确质量标准和检验方法\n• 约定验收期限和程序\n• 约定质量异议的提出期限'
    },
    { 
        id: 'delivery', 
        name: '交付条款', 
        keywords: ['交付', '交货', '运输', '风险转移', '交付地点'],
        level: 'medium', 
        desc: '交付方式和风险转移',
        suggestion: '• 明确交付地点、方式、时间\n• 约定风险转移时点\n• 注意运输费用的承担'
    }
];

// ==================== 法律文书模板库 ====================
const LEGAL_TEMPLATES = [
    {
        id: 'civil-complaint',
        name: '民事起诉状',
        category: '诉讼文书',
        icon: '📋',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">民事起诉状</h1>

<p style="margin-bottom: 12pt;"><strong>原告：</strong>______________，性别____，____族，____年____月____日出生</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>
<p style="margin-bottom: 12pt;">身份证号：____________________________</p>

<p style="margin-bottom: 12pt;"><strong>被告：</strong>______________，性别____，____族，____年____月____日出生</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>
<p style="margin-bottom: 12pt;">身份证号：____________________________（如已知）</p>

<p style="margin-bottom: 18pt;"><strong>诉讼请求：</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">一、判令被告______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">二、判令被告承担本案全部诉讼费用；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">三、______________________________。</p>

<p style="margin-bottom: 18pt;"><strong>事实与理由：</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">原告与被告之间因______________发生纠纷。具体事实如下：</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（详细陈述事实经过，包括时间、地点、人物、事件等）</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">综上所述，被告的行为已经严重侵害了原告的合法权益。为维护原告的合法权益，根据《中华人民共和国民法典》等相关法律规定，特向贵院提起诉讼，请求依法裁判。</p>

<p style="margin-bottom: 24pt;">此致</p>
<p style="margin-bottom: 24pt;">______________人民法院</p>

<p style="text-align: right; margin-bottom: 12pt;">具状人（签名或盖章）：______________</p>
<p style="text-align: right; margin-bottom: 24pt;">______年____月____日</p>

<p style="margin-bottom: 12pt;"><strong>附：</strong></p>
<p style="text-indent: 2em; margin-bottom: 6pt;">1. 本起诉状副本____份；</p>
<p style="text-indent: 2em;">2. 证据材料____份。</p>
</div>`
    },
    {
        id: 'civil-answer',
        name: '民事答辩状',
        category: '诉讼文书',
        icon: '📋',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">民事答辩状</h1>

<p style="margin-bottom: 12pt;"><strong>答辩人：</strong>______________，性别____，____族，____年____月____日出生</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>
<p style="margin-bottom: 12pt;">身份证号：____________________________</p>

<p style="margin-bottom: 12pt;"><strong>被答辩人：</strong>______________</p>

<p style="text-indent: 2em; margin-bottom: 18pt;">因______________诉答辩人______________一案，答辩人现提出答辩意见如下：</p>

<p style="margin-bottom: 12pt;"><strong>一、关于案件事实</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（陈述答辩人对事实的看法，指出原告陈述不实之处）</p>

<p style="margin-bottom: 12pt;"><strong>二、关于诉讼请求</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（对原告的诉讼请求逐一答辩，说明不应支持的理由）</p>

<p style="margin-bottom: 12pt;"><strong>三、法律依据</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（引用相关法律条文，说明答辩理由）</p>

<p style="text-indent: 2em; margin-bottom: 18pt;">综上所述，答辩人认为：______________。恳请贵院查明事实，依法驳回原告的诉讼请求。</p>

<p style="margin-bottom: 24pt;">此致</p>
<p style="margin-bottom: 24pt;">______________人民法院</p>

<p style="text-align: right; margin-bottom: 12pt;">答辩人（签名或盖章）：______________</p>
<p style="text-align: right; margin-bottom: 24pt;">______年____月____日</p>

<p style="margin-bottom: 12pt;"><strong>附：</strong></p>
<p style="text-indent: 2em; margin-bottom: 6pt;">1. 本答辩状副本____份；</p>
<p style="text-indent: 2em;">2. 证据材料____份。</p>
</div>`
    },
    {
        id: 'appeal',
        name: '民事上诉状',
        category: '诉讼文书',
        icon: '📋',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">民事上诉状</h1>

<p style="margin-bottom: 12pt;"><strong>上诉人（原审____告）：</strong>______________，性别____，____族，____年____月____日出生</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>
<p style="margin-bottom: 12pt;">身份证号：____________________________</p>

<p style="margin-bottom: 12pt;"><strong>被上诉人（原审____告）：</strong>______________，性别____，____族，____年____月____日出生</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>

<p style="text-indent: 2em; margin-bottom: 18pt;">上诉人因______________一案，不服______________人民法院于____年____月____日作出的（____）____字第____号民事判决/裁定，现提出上诉。</p>

<p style="margin-bottom: 18pt;"><strong>上诉请求：</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">一、撤销______________人民法院（____）____字第____号民事判决/裁定；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">二、改判______________；或发回重审；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">三、由被上诉人承担本案一审、二审全部诉讼费用。</p>

<p style="margin-bottom: 18pt;"><strong>上诉理由：</strong></p>

<p style="margin-bottom: 12pt;"><strong>一、原审判决认定事实错误</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（详细说明原审判决认定事实的错误之处）</p>

<p style="margin-bottom: 12pt;"><strong>二、原审判决适用法律错误</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（详细说明原审判决适用法律的错误之处）</p>

<p style="margin-bottom: 12pt;"><strong>三、原审判决程序违法</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（如有程序问题，在此说明）</p>

<p style="text-indent: 2em; margin-bottom: 18pt;">综上所述，原审判决存在认定事实不清、适用法律错误等问题。恳请二审法院查明事实，依法改判或发回重审。</p>

<p style="margin-bottom: 24pt;">此致</p>
<p style="margin-bottom: 24pt;">______________中级人民法院</p>

<p style="text-align: right; margin-bottom: 12pt;">上诉人（签名或盖章）：______________</p>
<p style="text-align: right; margin-bottom: 24pt;">______年____月____日</p>

<p style="margin-bottom: 12pt;"><strong>附：</strong></p>
<p style="text-indent: 2em; margin-bottom: 6pt;">1. 本上诉状副本____份；</p>
<p style="text-indent: 2em; margin-bottom: 6pt;">2. 原审判决书复印件____份；</p>
<p style="text-indent: 2em;">3. 证据材料____份。</p>
</div>`
    },
    {
        id: 'property-preservation',
        name: '财产保全申请书',
        category: '申请书',
        icon: '📝',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">财产保全申请书</h1>

<p style="margin-bottom: 12pt;"><strong>申请人：</strong>______________，性别____，____族，____年____月____日出生</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>
<p style="margin-bottom: 12pt;">身份证号：____________________________</p>

<p style="margin-bottom: 12pt;"><strong>被申请人：</strong>______________，性别____，____族，____年____月____日出生</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>

<p style="margin-bottom: 18pt;"><strong>申请事项：</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">请求贵院对被申请人的下列财产采取保全措施：</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">一、查封/冻结被申请人银行存款人民币______________元；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">二、查封被申请人名下位于______________的房产；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">三、______________。</p>

<p style="margin-bottom: 18pt;"><strong>事实与理由：</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">申请人与被申请人因______________纠纷一案，已向贵院提起诉讼/正在准备提起诉讼。现因被申请人有转移、隐匿财产的可能，如不及时采取保全措施，将使判决难以执行，给申请人造成难以弥补的损失。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">根据《中华人民共和国民事诉讼法》第一百零三条之规定，申请人特向贵院申请财产保全。申请人愿意提供______________作为担保。</p>

<p style="margin-bottom: 24pt;">此致</p>
<p style="margin-bottom: 24pt;">______________人民法院</p>

<p style="text-align: right; margin-bottom: 12pt;">申请人（签名或盖章）：______________</p>
<p style="text-align: right; margin-bottom: 24pt;">______年____月____日</p>

<p style="margin-bottom: 12pt;"><strong>附：</strong></p>
<p style="text-indent: 2em; margin-bottom: 6pt;">1. 被申请人财产线索；</p>
<p style="text-indent: 2em; margin-bottom: 6pt;">2. 担保财产证明材料；</p>
<p style="text-indent: 2em;">3. 申请人与被申请人法律关系证明材料。</p>
</div>`
    },
    {
        id: 'lawyer-letter',
        name: '律师函',
        category: '非诉讼文书',
        icon: '✉️',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">律 师 函</h1>

<p style="text-align: center; margin-bottom: 18pt;">______________（函号）</p>

<p style="margin-bottom: 18pt;"><strong>______________（收函人名称）：</strong></p>

<p style="text-indent: 2em; margin-bottom: 12pt;">______________律师事务所（以下简称"本所"）接受______________（以下简称"委托人"）的委托，指派______________律师（以下简称"本律师"）就______________事宜，致函如下：</p>

<p style="margin-bottom: 12pt;"><strong>一、基本事实</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">根据委托人提供的材料及相关法律规定，本律师经调查核实，现就相关事实说明如下：</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________（详细陈述事实经过）</p>

<p style="margin-bottom: 12pt;"><strong>二、法律分析</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">根据上述事实及《中华人民共和国民法典》______________等相关法律规定，______________（收函人）的行为已构成______________，依法应承担______________的法律责任。</p>

<p style="margin-bottom: 12pt;"><strong>三、律师意见</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">基于上述事实和法律分析，本律师代表委托人正式函告贵方：</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. ______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. ______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. ______________。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">请贵方于收到本函之日起____日内，与委托人或本律师联系，协商解决相关事宜。若逾期未予答复或拒绝履行义务，委托人将依法采取进一步法律措施，届时由此产生的一切法律后果及诉讼成本（包括但不限于诉讼费、律师费等）均由贵方承担。</p>

<p style="margin-bottom: 24pt;">特此函告！</p>

<p style="text-align: right; margin-bottom: 6pt;">______________律师事务所</p>
<p style="text-align: right; margin-bottom: 6pt;">律师：______________</p>
<p style="margin-bottom: 6pt;">联系地址：______________________________</p>
<p style="margin-bottom: 18pt;">联系电话：______________________________</p>

<p style="text-align: right; margin-bottom: 24pt;">____年____月____日</p>

<p style="text-indent: 2em;">（本函一式____份，具有同等法律效力）</p>
</div>`
    },
    {
        id: 'sales-contract',
        name: '买卖合同',
        category: '合同范本',
        icon: '📄',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">买 卖 合 同</h1>

<p style="text-align: center; margin-bottom: 18pt;">合同编号：______________</p>

<p style="margin-bottom: 12pt;"><strong>甲方（卖方）：</strong>______________</p>
<p style="margin-bottom: 12pt;">法定代表人：______________</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>

<p style="margin-bottom: 12pt;"><strong>乙方（买方）：</strong>______________</p>
<p style="margin-bottom: 12pt;">法定代表人：______________</p>
<p style="margin-bottom: 12pt;">住所地：______________________________</p>
<p style="margin-bottom: 12pt;">联系电话：____________________________</p>

<p style="text-indent: 2em; margin-bottom: 18pt;">甲乙双方经友好协商，就______________买卖事宜达成如下协议：</p>

<p style="margin-bottom: 12pt;"><strong>第一条 标的物</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">甲方同意出售，乙方同意购买以下标的物：</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">名称：______________</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">规格型号：______________</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">数量：______________</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">单价：人民币______________元</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">总价：人民币______________元（大写：______________）</p>

<p style="margin-bottom: 12pt;"><strong>第二条 质量标准</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">标的物的质量应当符合以下标准：</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________。</p>

<p style="margin-bottom: 12pt;"><strong>第三条 交付</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 交付时间：____年____月____日前；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 交付地点：______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 交付方式：______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">4. 运输费用由____方承担；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">5. 风险转移：标的物交付后，毁损、灭失的风险由乙方承担。</p>

<p style="margin-bottom: 12pt;"><strong>第四条 价款支付</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 支付方式：______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 支付期限：</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（1）合同签订后____日内，乙方向甲方支付定金人民币______________元；</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（2）标的物交付后____日内，乙方向甲方支付剩余价款人民币______________元。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 甲方收款账户：</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">开户行：______________</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">账号：______________</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">户名：______________</p>

<p style="margin-bottom: 12pt;"><strong>第五条 验收</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">乙方应在收到标的物后____日内进行验收。如有质量问题，应在验收期内书面通知甲方；逾期未提出异议的，视为验收合格。</p>

<p style="margin-bottom: 12pt;"><strong>第六条 违约责任</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 甲方逾期交货的，每逾期一日，应向乙方支付合同总价____%的违约金；逾期超过____日的，乙方有权解除合同，甲方应退还已收价款并支付合同总价____%的违约金。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 乙方逾期付款的，每逾期一日，应向甲方支付应付价款____%的违约金；逾期超过____日的，甲方有权解除合同，乙方应支付合同总价____%的违约金，甲方有权没收定金。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 因标的物质量不符合约定，乙方有权要求修理、更换、退货，甲方应承担因此产生的费用。</p>

<p style="margin-bottom: 12pt;"><strong>第七条 争议解决</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">本合同履行过程中如发生争议，双方应友好协商解决；协商不成的，任何一方可向______________人民法院提起诉讼。</p>

<p style="margin-bottom: 12pt;"><strong>第八条 其他约定</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________。</p>

<p style="margin-bottom: 12pt;"><strong>第九条 生效</strong></p>
<p style="text-indent: 2em; margin-bottom: 18pt;">本合同一式____份，甲乙双方各执____份，自双方签字或盖章之日起生效。</p>

<p style="margin-bottom: 24pt;"><strong>甲方（盖章）：</strong>___________________</p>
<p style="margin-bottom: 12pt;">法定代表人或授权代表（签字）：______________</p>
<p style="margin-bottom: 18pt;">签订日期：____年____月____日</p>

<p style="margin-bottom: 24pt;"><strong>乙方（盖章）：</strong>___________________</p>
<p style="margin-bottom: 12pt;">法定代表人或授权代表（签字）：______________</p>
<p style="margin-bottom: 18pt;">签订日期：____年____月____日</p>
</div>`
    },
    {
        id: 'lease-contract',
        name: '房屋租赁合同',
        category: '合同范本',
        icon: '🏠',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">房 屋 租 赁 合 同</h1>

<p style="text-align: center; margin-bottom: 18pt;">合同编号：______________</p>

<p style="margin-bottom: 12pt;"><strong>出租方（甲方）：</strong>______________</p>
<p style="margin-bottom: 12pt;">身份证号/统一社会信用代码：______________</p>
<p style="margin-bottom: 12pt;">联系电话：______________________________</p>
<p style="margin-bottom: 12pt;">通讯地址：______________________________</p>

<p style="margin-bottom: 12pt;"><strong>承租方（乙方）：</strong>______________</p>
<p style="margin-bottom: 12pt;">身份证号/统一社会信用代码：______________</p>
<p style="margin-bottom: 12pt;">联系电话：______________________________</p>
<p style="margin-bottom: 12pt;">通讯地址：______________________________</p>

<p style="text-indent: 2em; margin-bottom: 18pt;">根据《中华人民共和国民法典》及相关法律法规，甲乙双方在平等、自愿、公平、诚实信用的基础上，就房屋租赁事宜达成如下协议：</p>

<p style="margin-bottom: 12pt;"><strong>第一条 房屋基本情况</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">甲方出租给乙方的房屋位于：______________（详细地址）。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">房屋建筑面积：______________平方米。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">房屋用途：______________。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">房屋现状：______________（装修、家具家电等情况）。</p>

<p style="margin-bottom: 12pt;"><strong>第二条 租赁期限</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">租赁期限为____年/月，自____年____月____日起至____年____月____日止。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">租赁期满，乙方如需续租，应提前____日通知甲方，在同等条件下，乙方享有优先承租权。</p>

<p style="margin-bottom: 12pt;"><strong>第三条 租金及押金</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 租金标准：每月人民币______________元（大写：______________）。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 租金支付方式：______________（月付/季付/半年付/年付）。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 租金支付时间：每期租金应于______________日前支付。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">4. 押金：人民币______________元，于签订本合同时一次性支付。租赁期满或合同解除后，如乙方无违约行为，甲方应在____日内将押金无息退还乙方。</p>

<p style="margin-bottom: 12pt;"><strong>第四条 相关费用</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">租赁期间，下列费用由____方承担：</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 物业管理费：______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 水费、电费：______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 燃气费：______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">4. 网络费：______________；</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">5. 其他：______________。</p>

<p style="margin-bottom: 12pt;"><strong>第五条 房屋使用</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 乙方应按约定用途使用房屋，不得擅自改变房屋结构和用途。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 乙方不得转租、转借房屋。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 乙方应爱护房屋及设施，因使用不当造成损坏的，应负责修复或赔偿。</p>

<p style="margin-bottom: 12pt;"><strong>第六条 维修责任</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 房屋主体结构和固有设施由甲方负责维修。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 因乙方使用不当造成损坏的，由乙方负责维修或赔偿。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 乙方装修、增设设施的，应事先征得甲方书面同意，费用由乙方承担。合同终止时，乙方不得拆除固定装修，可拆除部分归乙方所有。</p>

<p style="margin-bottom: 12pt;"><strong>第七条 合同解除</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 经双方协商一致，可解除本合同。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 乙方有下列情形之一的，甲方有权单方解除合同，收回房屋，并不退还押金：</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（1）拖欠租金累计超过____日的；</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（2）擅自改变房屋用途的；</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（3）擅自转租、转借房屋的；</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（4）利用房屋从事违法活动的。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 甲方有下列情形之一的，乙方有权单方解除合同：</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（1）房屋存在安全隐患，严重影响居住使用的；</p>
<p style="text-indent: 4em; margin-bottom: 12pt;">（2）因甲方原因致使房屋无法使用的。</p>

<p style="margin-bottom: 12pt;"><strong>第八条 违约责任</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">1. 甲方违约解除合同的，应向乙方支付相当于____个月租金的违约金。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">2. 乙方违约解除合同的，应向甲方支付相当于____个月租金的违约金，押金不予退还。</p>
<p style="text-indent: 2em; margin-bottom: 12pt;">3. 任何一方逾期履行义务的，每逾期一日，应向对方支付____元的违约金。</p>

<p style="margin-bottom: 12pt;"><strong>第九条 争议解决</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">本合同履行过程中如发生争议，双方应友好协商解决；协商不成的，任何一方可向房屋所在地人民法院提起诉讼。</p>

<p style="margin-bottom: 12pt;"><strong>第十条 其他约定</strong></p>
<p style="text-indent: 2em; margin-bottom: 12pt;">______________。</p>

<p style="margin-bottom: 12pt;"><strong>第十一条 生效</strong></p>
<p style="text-indent: 2em; margin-bottom: 18pt;">本合同一式____份，甲乙双方各执____份，自双方签字之日起生效。</p>

<p style="margin-bottom: 18pt;"><strong>甲方（签字）：</strong>______________</p>
<p style="margin-bottom: 18pt;">签订日期：____年____月____日</p>

<p style="margin-bottom: 18pt;"><strong>乙方（签字）：</strong>______________</p>
<p style="margin-bottom: 18pt;">签订日期：____年____月____日</p>

<p style="margin-bottom: 12pt;"><strong>附：</strong>房屋交接清单</p>
</div>`
    },
    {
        id: 'evidence-list',
        name: '证据清单',
        category: '诉讼文书',
        icon: '📑',
        content: `<div style="font-family: '宋体', SimSun, serif; line-height: 2; color: #000; max-width: 210mm; margin: 0 auto; padding: 25mm 31.7mm;">
<h1 style="text-align: center; font-size: 22pt; font-weight: bold; margin-bottom: 24pt;">证 据 清 单</h1>

<p style="text-align: center; margin-bottom: 18pt;">案号：（____）____字第____号</p>

<p style="margin-bottom: 12pt;"><strong>原告/申请人：</strong>______________</p>
<p style="margin-bottom: 12pt;"><strong>被告/被申请人：</strong>______________</p>
<p style="margin-bottom: 18pt;"><strong>案由：</strong>______________</p>

<table style="width: 100%; border-collapse: collapse; margin-bottom: 24pt;">
<tr style="border: 1px solid #000;">
<td style="border: 1px solid #000; padding: 8px; text-align: center; width: 8%;">序号</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center; width: 20%;">证据名称</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center; width: 12%;">证据来源</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center; width: 30%;">证明目的</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center; width: 10%;">页数</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center; width: 20%;">原件/复印件</td>
</tr>
<tr style="border: 1px solid #000;">
<td style="border: 1px solid #000; padding: 8px; text-align: center;">1</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">________</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">____</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">__________</td>
</tr>
<tr style="border: 1px solid #000;">
<td style="border: 1px solid #000; padding: 8px; text-align: center;">2</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">________</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">____</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">__________</td>
</tr>
<tr style="border: 1px solid #000;">
<td style="border: 1px solid #000; padding: 8px; text-align: center;">3</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">________</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">____</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">__________</td>
</tr>
<tr style="border: 1px solid #000;">
<td style="border: 1px solid #000; padding: 8px; text-align: center;">4</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">________</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">____</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">__________</td>
</tr>
<tr style="border: 1px solid #000;">
<td style="border: 1px solid #000; padding: 8px; text-align: center;">5</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">________</td>
<td style="border: 1px solid #000; padding: 8px;">______________</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">____</td>
<td style="border: 1px solid #000; padding: 8px; text-align: center;">__________</td>
</tr>
</table>

<p style="margin-bottom: 12pt;"><strong>证据总页数：</strong>______________页</p>

<p style="margin-bottom: 18pt;"><strong>提交人（签名或盖章）：</strong>______________</p>
<p style="margin-bottom: 18pt;"><strong>提交日期：</strong>____年____月____日</p>

<p style="margin-bottom: 12pt;"><strong>接收人：</strong>______________</p>
<p style="margin-bottom: 12pt;"><strong>接收日期：</strong>____年____月____日</p>

<p style="text-indent: 2em;">（本清单一式两份，法院存档一份，提交人留存一份）</p>
</div>`
    }
];

// ==================== 法律数据库配置 ====================
const DATABASE_SOURCES = [
    { name: '国家法律法规数据库', url: 'https://flk.npc.gov.cn/' },
    { name: '北大法宝', url: 'https://www.pkulaw.com/' },
    { name: '威科先行', url: 'https://law.wkinfo.com.cn/' }
];

// ==================== 工具栏按钮事件绑定 ====================

document.addEventListener('DOMContentLoaded', () => {
    // 加载话术库
    loadPhraseLibrary();
    
    // 文书模板按钮
    document.getElementById('btnTemplate')?.addEventListener('click', () => {
        openModal('templateModal');
        renderTemplateList();
    });
    
    // 合同审查按钮
    document.getElementById('btnContractRisk')?.addEventListener('click', () => {
        openModal('contractRiskModal');
        bindContractEvents();
    });
    
    // 计算器按钮
    document.getElementById('btnCalculator')?.addEventListener('click', () => {
        openModal('calculatorModal');
        bindCalculatorEvents();
    });
    
    // 法律数据库按钮
    document.getElementById('btnDatabase')?.addEventListener('click', () => {
        openModal('databaseModal');
        initDatabaseSearch();
    });
    
    // 关闭按钮
    document.getElementById('closeTemplateBtn')?.addEventListener('click', () => closeModal('templateModal'));
    document.getElementById('closeContractRiskBtn')?.addEventListener('click', () => closeModal('contractRiskModal'));
    document.getElementById('closeCalculatorBtn')?.addEventListener('click', () => closeModal('calculatorModal'));
    document.getElementById('closeDatabaseBtn')?.addEventListener('click', () => closeModal('databaseModal'));
    
    // 点击遮罩关闭
    ['templateModal', 'contractRiskModal', 'calculatorModal', 'databaseModal'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', (e) => {
            if (e.target.id === id) closeModal(id);
        });
    });
});

// ==================== 通用弹窗操作 ====================

function openModal(modalId) {
    document.getElementById(modalId)?.classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId)?.classList.remove('active');
}

// ==================== 合同审查功能（纯规则分析）====================

function bindContractEvents() {
    const uploadArea = document.getElementById('contractUploadArea');
    const fileInput = document.getElementById('contractFileInput');
    
    uploadArea?.addEventListener('click', () => fileInput?.click());
    
    uploadArea?.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea?.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea?.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = e.dataTransfer?.files;
        if (files?.length) analyzeContract(files[0]);
    });
    
    fileInput?.addEventListener('change', (e) => {
        if (e.target.files?.length) analyzeContract(e.target.files[0]);
    });
}

async function analyzeContract(file) {
    // 显示结果区域
    document.getElementById('contractUploadArea').style.display = 'none';
    document.getElementById('contractRiskResult').style.display = 'block';
    
    // 读取文件内容
    let content = '';
    try {
        content = await readFileContent(file);
    } catch (err) {
        console.error('读取文件失败:', err);
        content = '';
    }
    
    // 纯规则匹配分析
    const risks = analyzeContractRisksByRules(content);
    renderRiskResults(risks);
}

function readFileContent(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.onerror = reject;
        
        if (file.name.endsWith('.pdf')) {
            // PDF需要特殊处理
            resolve('[PDF文档内容]');
        } else {
            reader.readAsText(file);
        }
    });
}

// 纯规则匹配分析（不使用AI）
function analyzeContractRisksByRules(content) {
    const results = [];
    const lowerContent = content.toLowerCase();
    
    CONTRACT_RISK_RULES.forEach(rule => {
        // 检查关键词是否出现
        const foundKeywords = rule.keywords.filter(kw => 
            content.includes(kw) || lowerContent.includes(kw.toLowerCase())
        );
        
        if (foundKeywords.length > 0) {
            // 基于规则分析风险等级
            let detectedLevel = rule.level;
            
            // 额外规则判断
            if (rule.id === 'penalty') {
                // 检查违约金比例
                const percentMatch = content.match(/(\d+)%/);
                if (percentMatch && parseInt(percentMatch[1]) > 30) {
                    detectedLevel = 'high';
                }
            }
            
            if (rule.id === 'jurisdiction') {
                // 检查是否有明确的管辖约定
                if (!content.includes('原告住所地') && !content.includes('被告住所地')) {
                    detectedLevel = 'medium';
                }
            }
            
            results.push({
                ...rule,
                detected: true,
                foundKeywords: foundKeywords,
                level: detectedLevel
            });
        } else {
            // 未发现相关条款
            results.push({
                ...rule,
                detected: false,
                level: 'missing',
                suggestion: '未发现相关条款，建议补充'
            });
        }
    });
    
    return results;
}

function renderRiskResults(risks) {
    const highCount = risks.filter(r => r.level === 'high').length;
    const mediumCount = risks.filter(r => r.level === 'medium').length;
    const lowCount = risks.filter(r => r.level === 'low').length;
    const missingCount = risks.filter(r => r.level === 'missing').length;
    
    document.getElementById('highRiskCount').textContent = highCount;
    document.getElementById('mediumRiskCount').textContent = mediumCount;
    document.getElementById('lowRiskCount').textContent = lowCount;
    
    const checklist = document.getElementById('riskChecklist');
    checklist.innerHTML = risks.map(r => `
        <div class="risk-item ${r.level}">
            <div class="risk-header">
                <span class="risk-level ${r.level}">${getLevelText(r.level)}</span>
                <span class="risk-name">${r.name}</span>
                ${r.foundKeywords ? `<span class="found-keywords">发现: ${r.foundKeywords.join(', ')}</span>` : ''}
            </div>
            <div class="risk-desc">${r.desc}</div>
            <div class="risk-suggestion">💡 ${r.suggestion.replace(/\n/g, '<br>')}</div>
        </div>
    `).join('');
}

function getLevelText(level) {
    const texts = { high: '高风险', medium: '中风险', low: '低风险', missing: '缺失' };
    return texts[level] || level;
}

// ==================== 计算器功能 ====================

function bindCalculatorEvents() {
    document.querySelectorAll('.calc-type-card').forEach(card => {
        card.addEventListener('click', () => {
            document.getElementById('calculatorTypes').style.display = 'none';
            showCalculatorForm(card.dataset.type);
        });
    });
}

function showCalculatorForm(type) {
    const container = document.getElementById('calculatorForm');
    container.style.display = 'block';
    
    const forms = {
        litigation: `
            <div class="calc-header">
                <button class="back-btn" onclick="backToCalcTypes()">← 返回</button>
                <h4>💰 诉讼费用计算器</h4>
            </div>
            <div class="calc-form">
                <div class="form-row">
                    <label>案件类型</label>
                    <select id="caseType">
                        <option value="property">财产案件</option>
                        <option value="divorce">离婚案件</option>
                        <option value="labor">劳动争议</option>
                        <option value="administrative">行政案件</option>
                    </select>
                </div>
                <div class="form-row">
                    <label>诉讼标的额（元）</label>
                    <input type="number" id="subjectAmount" placeholder="请输入金额">
                </div>
                <div class="form-row">
                    <label>地区</label>
                    <select id="region">
                        <option value="beijing">北京</option>
                        <option value="shanghai">上海</option>
                        <option value="guangdong">广东</option>
                        <option value="other">其他地区</option>
                    </select>
                </div>
                <button class="calc-btn" onclick="calculateLitigation()">计算</button>
            </div>
            <div class="calc-result" id="calcResult"></div>
        `,
        interest: `
            <div class="calc-header">
                <button class="back-btn" onclick="backToCalcTypes()">← 返回</button>
                <h4>📈 利息违约金计算器</h4>
            </div>
            <div class="calc-form">
                <div class="form-row">
                    <label>本金金额（元）</label>
                    <input type="number" id="principal" placeholder="请输入本金">
                </div>
                <div class="form-row">
                    <label>利率类型</label>
                    <select id="rateType">
                        <option value="lpr">LPR利率</option>
                        <option value="fixed">固定利率</option>
                        <option value="bank">银行同期贷款利率</option>
                    </select>
                </div>
                <div class="form-row">
                    <label>LPR倍数</label>
                    <select id="lprMultiple">
                        <option value="1">1倍</option>
                        <option value="1.3">1.3倍</option>
                        <option value="1.5">1.5倍</option>
                        <option value="4">4倍（民间借贷上限）</option>
                    </select>
                </div>
                <div class="form-row">
                    <label>起算日期</label>
                    <input type="date" id="startDate">
                </div>
                <div class="form-row">
                    <label>截止日期</label>
                    <input type="date" id="endDate">
                </div>
                <button class="calc-btn" onclick="calculateInterest()">计算</button>
            </div>
            <div class="calc-result" id="calcResult"></div>
        `,
        'personal-injury': `
            <div class="calc-header">
                <button class="back-btn" onclick="backToCalcTypes()">← 返回</button>
                <h4>🏥 人身损害赔偿计算器</h4>
            </div>
            <div class="calc-form">
                <div class="form-row">
                    <label>事故发生地</label>
                    <select id="accidentPlace">
                        <option value="beijing">北京</option>
                        <option value="shanghai">上海</option>
                        <option value="guangdong">广东</option>
                        <option value="other">其他地区</option>
                    </select>
                </div>
                <div class="form-row">
                    <label>医疗费（元）</label>
                    <input type="number" id="medicalFee" placeholder="已发生医疗费用">
                </div>
                <div class="form-row">
                    <label>误工天数</label>
                    <input type="number" id="lostDays" placeholder="误工天数">
                </div>
                <div class="form-row">
                    <label>日均工资（元）</label>
                    <input type="number" id="dailyWage" placeholder="日平均工资">
                </div>
                <div class="form-row">
                    <label>伤残等级</label>
                    <select id="disabilityLevel">
                        <option value="0">无伤残</option>
                        <option value="1">一级伤残</option>
                        <option value="2">二级伤残</option>
                        <option value="3">三级伤残</option>
                        <option value="4">四级伤残</option>
                        <option value="5">五级伤残</option>
                        <option value="6">六级伤残</option>
                        <option value="7">七级伤残</option>
                        <option value="8">八级伤残</option>
                        <option value="9">九级伤残</option>
                        <option value="10">十级伤残</option>
                    </select>
                </div>
                <div class="form-row">
                    <label>被扶养人人数</label>
                    <input type="number" id="dependents" placeholder="被扶养人数量" value="0">
                </div>
                <button class="calc-btn" onclick="calculatePersonalInjury()">计算</button>
            </div>
            <div class="calc-result" id="calcResult"></div>
        `,
        'work-injury': `
            <div class="calc-header">
                <button class="back-btn" onclick="backToCalcTypes()">← 返回</button>
                <h4>工伤赔偿计算器</h4>
            </div>
            <div class="calc-form">
                <div class="form-row">
                    <label>所在地区</label>
                    <select id="workRegion">
                        <option value="beijing">北京</option>
                        <option value="shanghai">上海</option>
                        <option value="guangdong">广东</option>
                        <option value="other">其他地区</option>
                    </select>
                </div>
                <div class="form-row">
                    <label>月平均工资（元）</label>
                    <input type="number" id="monthlyWage" placeholder="本人月平均工资">
                </div>
                <div class="form-row">
                    <label>伤残等级</label>
                    <select id="workDisabilityLevel">
                        <option value="0">未定级</option>
                        <option value="1">一级</option>
                        <option value="2">二级</option>
                        <option value="3">三级</option>
                        <option value="4">四级</option>
                        <option value="5">五级</option>
                        <option value="6">六级</option>
                        <option value="7">七级</option>
                        <option value="8">八级</option>
                        <option value="9">九级</option>
                        <option value="10">十级</option>
                    </select>
                </div>
                <div class="form-row">
                    <label>是否解除劳动关系</label>
                    <select id="terminateRelation">
                        <option value="no">否</option>
                        <option value="yes">是</option>
                    </select>
                </div>
                <button class="calc-btn" onclick="calculateWorkInjury()">计算</button>
            </div>
            <div class="calc-result" id="calcResult"></div>
        `
    };
    
    container.innerHTML = forms[type] || '<p>功能开发中...</p>';
}

function backToCalcTypes() {
    document.getElementById('calculatorTypes').style.display = 'grid';
    document.getElementById('calculatorForm').style.display = 'none';
    document.getElementById('calculatorForm').innerHTML = '';
}

// 诉讼费计算
function calculateLitigation() {
    const amount = parseFloat(document.getElementById('subjectAmount').value) || 0;
    const caseType = document.getElementById('caseType').value;
    
    let fee = 0;
    if (caseType === 'property') {
        // 财产案件分段累计
        if (amount <= 10000) fee = 50;
        else if (amount <= 100000) fee = 50 + (amount - 10000) * 0.025;
        else if (amount <= 200000) fee = 2300 + (amount - 100000) * 0.02;
        else if (amount <= 500000) fee = 4300 + (amount - 200000) * 0.015;
        else if (amount <= 1000000) fee = 8800 + (amount - 500000) * 0.01;
        else fee = 13800 + (amount - 1000000) * 0.005;
    } else if (caseType === 'divorce') {
        fee = amount > 200000 ? 300 + (amount - 200000) * 0.005 : 300;
    } else if (caseType === 'labor') {
        fee = 10; // 劳动争议案件固定收费
    } else {
        fee = 50; // 行政案件
    }
    
    document.getElementById('calcResult').innerHTML = `
        <div class="result-item">
            <span class="result-label">案件受理费</span>
            <span class="result-value">${fee.toFixed(2)} 元</span>
        </div>
        <div class="result-note">
            * 以上为法院案件受理费，不包含律师费、保全费等其他费用
        </div>
    `;
}

// 利息计算
function calculateInterest() {
    const principal = parseFloat(document.getElementById('principal').value) || 0;
    const startDate = new Date(document.getElementById('startDate').value);
    const endDate = new Date(document.getElementById('endDate').value);
    const multiple = parseFloat(document.getElementById('lprMultiple').value);
    
    // 当前LPR（示例值）
    const lpr = 0.0345; // 3.45%
    const dailyRate = (lpr * multiple) / 365;
    
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const interest = principal * dailyRate * days;
    
    document.getElementById('calcResult').innerHTML = `
        <div class="result-table">
            <div class="result-row">
                <span>本金</span>
                <span>${principal.toLocaleString()} 元</span>
            </div>
            <div class="result-row">
                <span>利率</span>
                <span>${(lpr * multiple * 100).toFixed(2)}%/年</span>
            </div>
            <div class="result-row">
                <span>计息天数</span>
                <span>${days} 天</span>
            </div>
            <div class="result-row highlight">
                <span>应付利息</span>
                <span>${interest.toFixed(2)} 元</span>
            </div>
            <div class="result-row highlight">
                <span>本息合计</span>
                <span>${(principal + interest).toFixed(2)} 元</span>
            </div>
        </div>
    `;
}

// 人身损害赔偿计算
function calculatePersonalInjury() {
    const medicalFee = parseFloat(document.getElementById('medicalFee').value) || 0;
    const lostDays = parseFloat(document.getElementById('lostDays').value) || 0;
    const dailyWage = parseFloat(document.getElementById('dailyWage').value) || 0;
    const disabilityLevel = parseInt(document.getElementById('disabilityLevel').value);
    const dependents = parseInt(document.getElementById('dependents').value) || 0;
    
    // 各地城镇居民人均可支配收入（示例值）
    const avgIncome = 80000; // 年
    
    let lostWages = lostDays * dailyWage;
    let disabilityAllowance = 0;
    
    if (disabilityLevel > 0) {
        const coefficient = (11 - disabilityLevel) * 0.1;
        disabilityAllowance = avgIncome * 20 * coefficient;
    }
    
    let dependentFee = dependents * 30000;
    
    const total = medicalFee + lostWages + disabilityAllowance + dependentFee;
    
    document.getElementById('calcResult').innerHTML = `
        <div class="result-table">
            <div class="result-row">
                <span>医疗费</span>
                <span>${medicalFee.toFixed(2)} 元</span>
            </div>
            <div class="result-row">
                <span>误工费</span>
                <span>${lostWages.toFixed(2)} 元</span>
            </div>
            <div class="result-row">
                <span>残疾赔偿金</span>
                <span>${disabilityAllowance.toFixed(2)} 元</span>
            </div>
            <div class="result-row">
                <span>被扶养人生活费</span>
                <span>${dependentFee.toFixed(2)} 元</span>
            </div>
            <div class="result-row highlight">
                <span>预估赔偿总额</span>
                <span>${total.toFixed(2)} 元</span>
            </div>
        </div>
        <div class="result-note">
            * 以上为估算金额，实际赔偿需根据伤残鉴定、护理依赖程度等具体情况确定
        </div>
    `;
}

// 工伤赔偿计算
function calculateWorkInjury() {
    const monthlyWage = parseFloat(document.getElementById('monthlyWage').value) || 0;
    const level = parseInt(document.getElementById('workDisabilityLevel').value);
    const terminate = document.getElementById('terminateRelation').value === 'yes';
    
    const subsidyMonths = {
        1: 27, 2: 25, 3: 23, 4: 21,
        5: 18, 6: 16, 7: 13, 8: 11, 9: 9, 10: 7
    };
    
    const medicalMonths = {
        5: 18, 6: 15, 7: 12, 8: 10, 9: 8, 10: 6
    };
    
    const employmentMonths = {
        5: 18, 6: 15, 7: 12, 8: 10, 9: 8, 10: 6
    };
    
    let disabilitySubsidy = level > 0 ? monthlyWage * (subsidyMonths[level] || 0) : 0;
    let medicalSubsidy = 0;
    let employmentSubsidy = 0;
    
    if (terminate && level >= 5) {
        medicalSubsidy = monthlyWage * (medicalMonths[level] || 0);
        employmentSubsidy = monthlyWage * (employmentMonths[level] || 0);
    }
    
    const total = disabilitySubsidy + medicalSubsidy + employmentSubsidy;
    
    document.getElementById('calcResult').innerHTML = `
        <div class="result-table">
            <div class="result-row">
                <span>一次性伤残补助金</span>
                <span>${disabilitySubsidy.toFixed(2)} 元</span>
            </div>
            ${terminate ? `
            <div class="result-row">
                <span>一次性工伤医疗补助金</span>
                <span>${medicalSubsidy.toFixed(2)} 元</span>
            </div>
            <div class="result-row">
                <span>一次性伤残就业补助金</span>
                <span>${employmentSubsidy.toFixed(2)} 元</span>
            </div>
            ` : ''}
            <div class="result-row highlight">
                <span>预估赔偿总额</span>
                <span>${total.toFixed(2)} 元</span>
            </div>
        </div>
        <div class="result-note">
            * 以上为估算金额，实际赔偿标准以当地社保部门核定为准
        </div>
    `;
}

// ==================== 法律数据库功能 ====================

function initDatabaseSearch() {
    // 默认加载国家法律法规数据库
    switchDbSource(0);
}

function switchDbSource(index) {
    const iframe = document.getElementById('dbIframe');
    const tabs = document.querySelectorAll('.db-tab');
    
    // 更新标签状态
    tabs.forEach((tab, i) => {
        tab.classList.toggle('active', i === index);
    });
    
    // 加载对应网站
    if (iframe && DATABASE_SOURCES[index]) {
        iframe.src = DATABASE_SOURCES[index].url;
    }
}

// ==================== 文书模板功能 ====================

let currentTemplate = null;

function renderTemplateList() {
    const container = document.getElementById('templateList');
    document.getElementById('templateList').style.display = 'grid';
    document.getElementById('templateEditor').style.display = 'none';
    
    // 按类别分组
    const categories = {};
    LEGAL_TEMPLATES.forEach(t => {
        if (!categories[t.category]) categories[t.category] = [];
        categories[t.category].push(t);
    });
    
    let html = '';
    Object.keys(categories).forEach(category => {
        html += `<div class="template-category">
            <div class="category-title">${category}</div>
            <div class="category-items">
                ${categories[category].map(t => `
                    <div class="template-item" onclick="selectTemplate('${t.id}')">
                        <span class="template-icon">${t.icon}</span>
                        <span class="template-name">${t.name}</span>
                    </div>
                `).join('')}
            </div>
        </div>`;
    });
    
    container.innerHTML = html;
}

function selectTemplate(id) {
    currentTemplate = LEGAL_TEMPLATES.find(t => t.id === id);
    if (!currentTemplate) return;
    
    document.getElementById('templateList').style.display = 'none';
    document.getElementById('templateEditor').style.display = 'flex';
    document.getElementById('templateTitle').textContent = currentTemplate.name;
    
    // 使用HTML编辑器
    const editorContainer = document.getElementById('templateContent');
    editorContainer.innerHTML = currentTemplate.content;
    editorContainer.contentEditable = true;
}

function backToTemplateList() {
    document.getElementById('templateList').style.display = 'grid';
    document.getElementById('templateEditor').style.display = 'none';
    currentTemplate = null;
}

function downloadTemplate(format) {
    const editorContainer = document.getElementById('templateContent');
    const title = currentTemplate ? currentTemplate.name : '法律文书';
    const now = new Date();
    const dateStr = `${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}`;
    
    if (format === 'txt') {
        // 导出为纯文本
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = editorContainer.innerHTML;
        const text = tempDiv.innerText;
        
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title}_${dateStr}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    } else if (format === 'doc') {
        // 导出为Word文档（保持格式）
        const htmlContent = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" 
      xmlns:w="urn:schemas-microsoft-com:office:word" 
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${title}</title>
<!--[if gte mso 9]>
<xml>
<w:WordDocument>
<w:View>Print</w:View>
<w:Zoom>100</w:Zoom>
<w:DoNotOptimizeForBrowser/>
</w:WordDocument>
</xml>
<![endif]-->
<style>
@page {
    size: A4;
    margin: 2.54cm;
}
body {
    font-family: '宋体', SimSun, serif;
    font-size: 12pt;
    line-height: 2;
}
h1 {
    font-size: 22pt;
    font-weight: bold;
    text-align: center;
    margin-bottom: 24pt;
}
p {
    margin-bottom: 12pt;
}
strong {
    font-weight: bold;
}
table {
    width: 100%;
    border-collapse: collapse;
}
td {
    border: 1px solid #000;
    padding: 8px;
}
</style>
</head>
<body>
${editorContainer.innerHTML}
</body>
</html>`;
        
        const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title}_${dateStr}.doc`;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    // 提示保存成功
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '保存成功！';
    btn.style.background = '#10b981';
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
    }, 1500);
}

// ==================== 话术库功能 ====================

// 话术库数据
let PHRASE_LIBRARY = [];
let currentPhraseCategory = '全部';
let savedEditorRange = null; // 保存编辑器的光标位置

// 加载话术库数据
async function loadPhraseLibrary() {
    try {
        const response = await fetch('phrase-library.json');
        if (!response.ok) {
            throw new Error('加载话术库失败');
        }
        PHRASE_LIBRARY = await response.json();
        initPhraseLibrary();
    } catch (error) {
        console.error('加载话术库失败:', error);
        // 使用默认的空数组
        PHRASE_LIBRARY = [];
        initPhraseLibrary();
    }
}

// 初始化话术库
function initPhraseLibrary() {
    // 渲染分类标签
    renderCategoryTabs();
    // 渲染话术列表
    renderPhraseList();
    
    // 实时监听光标位置变化
    document.addEventListener('selectionchange', () => {
        const editor = document.getElementById('templateContent');
        if (!editor) return;
        
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            // 只有当光标在编辑器内时才保存
            if (editor.contains(range.commonAncestorContainer)) {
                savedEditorRange = range.cloneRange();
            }
        }
    });
}

// 渲染分类标签
function renderCategoryTabs() {
    const tabsContainer = document.getElementById('phraseCategoryTabs');
    if (!tabsContainer) return;
    
    // 获取所有分类
    const categories = ['全部', ...new Set(PHRASE_LIBRARY.map(p => p.category))];
    
    tabsContainer.innerHTML = categories.map(cat => `
        <button class="phrase-category-tab ${cat === currentPhraseCategory ? 'active' : ''}" 
                onclick="filterByCategory('${cat}')">
            ${cat}
        </button>
    `).join('');
}

// 按分类筛选
function filterByCategory(category) {
    currentPhraseCategory = category;
    renderCategoryTabs();
    renderPhraseList();
}

// 搜索话术
function searchPhrases(keyword) {
    renderPhraseList(keyword);
}

// 渲染话术列表
function renderPhraseList(searchKeyword = '') {
    const listContainer = document.getElementById('phraseList');
    if (!listContainer) return;
    
    let filteredPhrases = PHRASE_LIBRARY;
    
    // 按分类筛选
    if (currentPhraseCategory !== '全部') {
        filteredPhrases = filteredPhrases.filter(p => p.category === currentPhraseCategory);
    }
    
    // 按关键词搜索
    if (searchKeyword && searchKeyword.trim()) {
        const keyword = searchKeyword.toLowerCase().trim();
        filteredPhrases = filteredPhrases.filter(p => 
            p.text.toLowerCase().includes(keyword) ||
            p.keywords.some(kw => kw.toLowerCase().includes(keyword))
        );
    }
    
    if (filteredPhrases.length === 0) {
        listContainer.innerHTML = `
            <div class="phrase-empty">
                ${searchKeyword ? '未找到匹配的话术' : '暂无话术'}
            </div>
        `;
        return;
    }
    
    listContainer.innerHTML = filteredPhrases.map(phrase => {
        // 高亮搜索关键词
        let displayText = phrase.text;
        if (searchKeyword && searchKeyword.trim()) {
            const regex = new RegExp(`(${searchKeyword})`, 'gi');
            displayText = phrase.text.replace(regex, '<span class="phrase-highlight">$1</span>');
        }
        
        // 检查是否包含变量占位符
        const hasVariables = phrase.text.includes('{{');
        
        return `
            <div class="phrase-item" onclick="insertPhrase('${phrase.id}')">
                <div class="phrase-item-category">${phrase.category}</div>
                <div class="phrase-item-preview">${displayText.substring(0, 50)}${displayText.length > 50 ? '...' : ''}</div>
                <div class="phrase-item-full">${displayText}</div>
                <div class="phrase-insert-hint">
                    📝 点击插入
                    ${hasVariables ? ' · 包含可替换变量' : ''}
                </div>
            </div>
        `;
    }).join('');
}

// 插入话术到编辑器
function insertPhrase(phraseId) {
    const phrase = PHRASE_LIBRARY.find(p => p.id === phraseId);
    if (!phrase) return;
    
    const editor = document.getElementById('templateContent');
    if (!editor) return;
    
    // 检查是否包含变量
    const hasVariables = phrase.text.includes('{{');
    
    // 获取选择对象
    const selection = window.getSelection();
    
    // 先聚焦编辑器
    editor.focus();
    
    // 优先使用保存的光标位置
    if (savedEditorRange) {
        selection.removeAllRanges();
        selection.addRange(savedEditorRange);
    } else {
        // 如果没有保存的位置，检查当前光标是否在编辑器内
        if (selection.rangeCount > 0) {
            const currentRange = selection.getRangeAt(0);
            if (!editor.contains(currentRange.commonAncestorContainer)) {
                // 如果不在编辑器内，移动到末尾
                const newRange = document.createRange();
                newRange.selectNodeContents(editor);
                newRange.collapse(false); // false = 折叠到末尾
                selection.removeAllRanges();
                selection.addRange(newRange);
            }
        } else {
            // 如果没有任何范围，移动到末尾
            const newRange = document.createRange();
            newRange.selectNodeContents(editor);
            newRange.collapse(false);
            selection.removeAllRanges();
            selection.addRange(newRange);
        }
    }
    
    // 使用 execCommand 插入文本（更可靠）
    document.execCommand('insertText', false, phrase.text);
    
    // 清除保存的光标位置
    savedEditorRange = null;
    
    // 如果包含变量，显示提示
    if (hasVariables) {
        showToast('已插入话术，请替换 {{变量}} 内容');
    } else {
        showToast('话术已插入');
    }
    
    // 确保编辑器保持焦点
    editor.focus();
}

// 显示提示消息
function showToast(message) {
    // 检查是否已有 toast
    let toast = document.querySelector('.phrase-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'phrase-toast';
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 10000;
            animation: fadeInUp 0.3s ease;
        `;
        document.body.appendChild(toast);
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translate(-50%, 20px);
                }
                to {
                    opacity: 1;
                    transform: translate(-50%, 0);
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    toast.textContent = message;
    toast.style.animation = 'fadeInUp 0.3s ease';
    
    // 3秒后移除
    setTimeout(() => {
        if (toast && toast.parentNode) {
            toast.style.opacity = '0';
            setTimeout(() => {
                if (toast && toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }
    }, 3000);
}

// 切换话术库显示/隐藏
function togglePhraseLibrary() {
    const phraseLibrary = document.getElementById('phraseLibrary');
    if (!phraseLibrary) return;
    
    const isCollapsed = phraseLibrary.classList.toggle('collapsed');
    
    // 更新按钮提示
    const toggleBtn = phraseLibrary.querySelector('.phrase-toggle-btn');
    if (toggleBtn) {
        toggleBtn.title = isCollapsed ? '展开话术库' : '隐藏话术库';
    }
}
