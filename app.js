/* ROTINA — aplicativo pessoal local-first. A pesquisa nutricional pode consultar o Open Food Facts. */
(() => {
  'use strict';

  const STORAGE_KEY = 'rotina_app_v1';
  const SESSION_UNLOCK = 'rotina_unlocked';
  const DAY_NAMES = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
  const MONTH_NAMES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  const CATEGORY_META = {
    alimentacao: { label:'Alimentação', icon:'🍽️', color:'#d7982d' },
    agua: { label:'Água', icon:'💧', color:'#356a9a' },
    sono: { label:'Sono', icon:'🌙', color:'#6f52a3' },
    trendwear: { label:'Trendwear', icon:'👕', color:'#355c7d' },
    quadroja: { label:'Quadro Já', icon:'🖼️', color:'#b3261e' },
    academia: { label:'Academia', icon:'🏋️', color:'#2e7d52' },
    igreja: { label:'Igreja', icon:'⛪', color:'#7b5ea7' },
    japones: { label:'Japonês', icon:'🇯🇵', color:'#c33b32' },
    organizacao: { label:'Organização', icon:'🧹', color:'#627d57' },
    financas: { label:'Finanças', icon:'💰', color:'#9b6a18' },
    diversao: { label:'Diversão', icon:'🎮', color:'#4e6aa8' },
    compras: { label:'Compras', icon:'🛒', color:'#a55b24' },
    saude: { label:'Saúde', icon:'❤️', color:'#a42b43' },
    outros: { label:'Outros', icon:'📌', color:'#6e6965' }
  };

  const DAY_MODE_META = {
    normal: { label:'Normal', icon:'🟢', className:'normal', title:'Dia normal', message:'Siga a rotina-base, uma coisa por vez.' },
    overloaded: { label:'Sobrecarregado', icon:'🟡', className:'overloaded', title:'Hoje está pesado', message:'O aplicativo reduzirá o dia para compromissos e poucas prioridades reais.' },
    crisis: { label:'Crise', icon:'🔴', className:'crisis', title:'Hoje deu ruim', message:'Hoje o objetivo é manter você funcionando. O restante fica protegido.' },
    recovery: { label:'Retomada', icon:'🔵', className:'recovery', title:'Você está voltando', message:'Sem compensar dias perdidos. Vamos reconstruir o ritmo com poucas ações.' }
  };

  const CRISIS_ESSENTIAL_CATEGORIES = new Set(['agua','alimentacao','sono']);
  const FIXED_COMMITMENT_CATEGORIES = new Set(['igreja','japones']);

  const DEVOTIONALS = [
    { ref:'Salmos 118:24', verse:'Este é o dia que o Senhor fez; vamos nos alegrar e viver este dia com gratidão.', reflection:'O dia não precisa começar perfeito para ter valor. Comece reconhecendo que você recebeu uma nova oportunidade para agir com sabedoria.', prayer:'Senhor, obrigado por este novo dia. Dá-me clareza para o que importa, força para começar e humildade para depender de Ti.' },
    { ref:'Provérbios 16:3', verse:'Consagre ao Senhor tudo o que você faz, e os seus planos serão firmados.', reflection:'Planejar é importante, mas não precisamos carregar tudo sozinhos. Entregue suas tarefas a Deus e faça com fidelidade o próximo passo.', prayer:'Senhor, entrego a Ti meu trabalho, meus projetos e minhas preocupações. Orienta minhas decisões e firma meus passos.' },
    { ref:'Filipenses 4:6-7', verse:'Apresente a Deus suas necessidades com oração, súplica e gratidão.', reflection:'Quando a mente estiver cheia, transforme a preocupação em uma conversa com Deus. Gratidão e oração ajudam a colocar cada coisa no lugar.', prayer:'Pai, recebe minhas preocupações. Guarda meu coração e minha mente e ajuda-me a viver este dia em paz.' },
    { ref:'Isaías 41:10', verse:'Não tema, porque Eu estou com você; Eu o fortaleço e o ajudo.', reflection:'Você não precisa enfrentar o dia acreditando apenas na própria força. Deus permanece presente também nas tarefas comuns e difíceis.', prayer:'Deus, lembra-me da Tua presença. Fortalece-me nos momentos de cansaço e ajuda-me a não desistir do que precisa ser feito.' },
    { ref:'Colossenses 3:23', verse:'Tudo o que fizerem, façam de coração, como para o Senhor.', reflection:'Até uma tarefa pequena pode ser feita com propósito. O valor do seu trabalho não depende apenas de aplausos ou resultados imediatos.', prayer:'Senhor, ensina-me a trabalhar com sinceridade e excelência, mesmo nas tarefas que ninguém vê.' },
    { ref:'Mateus 6:34', verse:'Não se preocupem com o amanhã; cada dia tem seus próprios cuidados.', reflection:'Planejar o amanhã é útil, mas tentar resolver toda a vida agora paralisa. Cuide do que pertence a este dia.', prayer:'Jesus, ajuda-me a permanecer no presente. Dá-me sabedoria para fazer hoje o que está ao meu alcance.' },
    { ref:'Lamentações 3:22-23', verse:'As misericórdias do Senhor se renovam a cada manhã; grande é a Sua fidelidade.', reflection:'Um dia difícil não encerra sua história. A manhã oferece recomeço, correção e continuidade.', prayer:'Senhor, obrigado porque Tua misericórdia se renova. Ajuda-me a recomeçar sem culpa e a caminhar com constância.' }
  ];



  const COMMON_FOODS = [
    {id:'local_arroz_branco',name:'Arroz branco cozido',brand:'Base local',kcal:128,protein:2.5,carbs:28.1,fat:0.2,source:'local'},
    {id:'local_arroz_integral',name:'Arroz integral cozido',brand:'Base local',kcal:124,protein:2.6,carbs:25.8,fat:1.0,source:'local'},
    {id:'local_feijao_carioca',name:'Feijão carioca cozido',brand:'Base local',kcal:76,protein:4.8,carbs:13.6,fat:0.5,source:'local'},
    {id:'local_feijao_preto',name:'Feijão preto cozido',brand:'Base local',kcal:77,protein:4.5,carbs:14.0,fat:0.5,source:'local'},
    {id:'local_frango_peito',name:'Peito de frango grelhado',brand:'Base local',kcal:159,protein:32.0,carbs:0,fat:2.5,source:'local'},
    {id:'local_frango_coxa',name:'Coxa de frango assada com pele',brand:'Base local',kcal:215,protein:27.0,carbs:0,fat:11.0,source:'local'},
    {id:'local_patinho',name:'Patinho bovino grelhado',brand:'Base local',kcal:219,protein:35.9,carbs:0,fat:7.3,source:'local'},
    {id:'local_carne_moida',name:'Carne moída bovina refogada',brand:'Base local',kcal:212,protein:26.0,carbs:0,fat:12.0,source:'local'},
    {id:'local_ovo',name:'Ovo de galinha inteiro cozido',brand:'Base local',kcal:146,protein:13.3,carbs:0.6,fat:9.5,source:'local'},
    {id:'local_pao_frances',name:'Pão francês',brand:'Base local',kcal:300,protein:8.0,carbs:58.6,fat:3.1,source:'local'},
    {id:'local_pao_forma',name:'Pão de forma tradicional',brand:'Base local',kcal:253,protein:9.4,carbs:49.0,fat:3.3,source:'local'},
    {id:'local_leite_integral',name:'Leite integral',brand:'Base local',kcal:61,protein:3.2,carbs:4.8,fat:3.3,source:'local'},
    {id:'local_leite_desnatado',name:'Leite desnatado',brand:'Base local',kcal:35,protein:3.4,carbs:5.0,fat:0.2,source:'local'},
    {id:'local_banana',name:'Banana prata',brand:'Base local',kcal:98,protein:1.3,carbs:26.0,fat:0.1,source:'local'},
    {id:'local_maca',name:'Maçã com casca',brand:'Base local',kcal:56,protein:0.3,carbs:15.2,fat:0.1,source:'local'},
    {id:'local_mamao',name:'Mamão papaia',brand:'Base local',kcal:40,protein:0.5,carbs:10.4,fat:0.1,source:'local'},
    {id:'local_aveia',name:'Aveia em flocos',brand:'Base local',kcal:394,protein:13.9,carbs:66.6,fat:8.5,source:'local'},
    {id:'local_pasta_amendoim',name:'Pasta de amendoim integral',brand:'Base local',kcal:588,protein:25.0,carbs:20.0,fat:50.0,source:'local'},
    {id:'local_amendoim',name:'Amendoim torrado',brand:'Base local',kcal:606,protein:22.5,carbs:18.7,fat:54.0,source:'local'},
    {id:'local_macarrao',name:'Macarrão cozido',brand:'Base local',kcal:157,protein:5.8,carbs:30.9,fat:0.9,source:'local'},
    {id:'local_batata',name:'Batata inglesa cozida',brand:'Base local',kcal:87,protein:1.9,carbs:20.1,fat:0.1,source:'local'},
    {id:'local_batata_doce',name:'Batata-doce cozida',brand:'Base local',kcal:76,protein:0.6,carbs:18.4,fat:0.1,source:'local'},
    {id:'local_mandioca',name:'Mandioca cozida',brand:'Base local',kcal:125,protein:0.6,carbs:30.1,fat:0.3,source:'local'},
    {id:'local_farofa',name:'Farofa pronta',brand:'Base local',kcal:406,protein:4.8,carbs:81.0,fat:8.0,source:'local'},
    {id:'local_queijo_mussarela',name:'Queijo mussarela',brand:'Base local',kcal:300,protein:22.0,carbs:2.2,fat:22.0,source:'local'},
    {id:'local_presunto',name:'Presunto cozido',brand:'Base local',kcal:145,protein:21.0,carbs:1.5,fat:6.0,source:'local'},
    {id:'local_iogurte',name:'Iogurte natural integral',brand:'Base local',kcal:61,protein:3.5,carbs:4.7,fat:3.3,source:'local'},
    {id:'local_whey',name:'Whey protein concentrado genérico',brand:'Base local',kcal:400,protein:80.0,carbs:8.0,fat:6.0,source:'local'},
    {id:'local_azeite',name:'Azeite de oliva',brand:'Base local',kcal:884,protein:0,carbs:0,fat:100,source:'local'},
    {id:'local_alface',name:'Alface crua',brand:'Base local',kcal:15,protein:1.4,carbs:2.9,fat:0.2,source:'local'},
    {id:'local_tomate',name:'Tomate cru',brand:'Base local',kcal:18,protein:0.9,carbs:3.9,fat:0.2,source:'local'},
    {id:'local_bolo',name:'Bolo simples',brand:'Estimativa genérica',kcal:350,protein:5.0,carbs:55.0,fat:13.0,source:'local'},
    {id:'local_acucar',name:'Açúcar refinado',brand:'Base local',kcal:387,protein:0,carbs:100,fat:0,source:'local'},
    {id:'local_cafe_acucar',name:'Café com açúcar',brand:'Estimativa genérica',kcal:35,protein:0.1,carbs:8.5,fat:0,source:'local'},
    {id:'local_tapioca',name:'Tapioca preparada sem recheio',brand:'Base local',kcal:230,protein:0.2,carbs:56.0,fat:0.1,source:'local'},
    {id:'local_cuscuz',name:'Cuscuz de milho cozido',brand:'Base local',kcal:112,protein:2.2,carbs:25.3,fat:0.7,source:'local'},
    {id:'local_granola',name:'Granola tradicional',brand:'Estimativa genérica',kcal:450,protein:10.0,carbs:68.0,fat:16.0,source:'local'},
    {id:'local_abacate',name:'Abacate',brand:'Base local',kcal:160,protein:2.0,carbs:8.5,fat:14.7,source:'local'}
  ];

  const uid = (prefix='id') => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
  const pad = n => String(n).padStart(2,'0');
  const localDate = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
  const parseLocalDate = value => {
    const [y,m,d] = String(value).split('-').map(Number);
    return new Date(y,m-1,d);
  };
  const addDays = (date, amount) => { const d = new Date(date); d.setDate(d.getDate()+amount); return d; };
  const formatDate = value => {
    const d = typeof value === 'string' ? parseLocalDate(value) : value;
    return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`;
  };
  const formatMoney = value => Number(value || 0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const minutesOf = time => { if (!time) return 9999; const [h,m] = time.split(':').map(Number); return h*60+m; };
  const nowMinutes = () => { const n = new Date(); return n.getHours()*60+n.getMinutes(); };
  const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
  const sum = (arr, getter=x=>x) => arr.reduce((a,x)=>a+Number(getter(x)||0),0);
  const todayKey = () => localDate();
  const getWeekStart = (date = new Date()) => { const d = new Date(date); const day = d.getDay(); d.setDate(d.getDate() - (day === 0 ? 6 : day - 1)); d.setHours(0,0,0,0); return d; };

  function createDefaultData() {
    const today = todayKey();
    const tomorrow = localDate(addDays(new Date(),1));
    return {
      version: 6,
      profile: {
        configured: false,
        name: 'Luan',
        pinHash: '',
        theme: 'auto',
        calorieTarget: 3000,
        waterTarget: 2000,
        cupSize: 250,
        weight: 60,
        weightGoal: 70,
        sleepNormal: '22:15',
        sleepClass: '22:45',
        wakeTime: '06:00',
        notifications: true,
        sound: true,
        vibration: true,
        lastActive: Date.now()
      },
      gamification: { xp:0, level:1, stamps:0, achievements:[], daily:{} },
      settings: { activeEnergy:'media', agendaMode:'dia', agendaDate:today, financeAccount:'pessoal', moreView:'menu' },
      dayModes: {},
      criticalProblems: [
        {
          id:'trendwear-ie-block',
          title:'Inscrição estadual bloqueada',
          area:'Trendwear',
          status:'critico',
          summary:'A inscrição estadual da Trendwear está bloqueada e isso afeta a operação, o caixa e a capacidade de emitir ou receber notas.',
          nextActions:[
            {id:uid('problem-action'),title:'Reunir em um só lugar os documentos, valores e mensagens sobre o bloqueio',done:false,createdAt:Date.now()},
            {id:uid('problem-action'),title:'Registrar exatamente qual foi a orientação mais recente do contador ou da SEF/MG',done:false,createdAt:Date.now()},
            {id:uid('problem-action'),title:'Definir apenas o próximo contato ou procedimento possível',done:false,createdAt:Date.now()}
          ],
          history:[],
          createdAt:Date.now(),
          updatedAt:Date.now()
        }
      ],
      focusSession: null,
      tasks: [
        { id:uid('task'), title:'Levantar o capital necessário para o primeiro lote', description:'Definir quanto falta e quais formas reais existem para levantar o valor.', category:'quadroja', projectId:'quadroja', date:tomorrow, time:'18:30', deadline:tomorrow, importance:4, urgency:2, energy:'media', duration:25, status:'planejada', reschedules:0, pauses:0, nextAction:'Anotar todos os custos conhecidos do primeiro lote.', createdAt:Date.now(), moneyRequired:0, completedAt:null },
        { id:uid('task'), title:'Revisar pendências prioritárias da Trendwear', description:'Escolher no máximo três pendências que realmente precisam avançar.', category:'trendwear', projectId:'trendwear', date:today, time:'07:10', deadline:today, importance:5, urgency:4, energy:'media', duration:15, status:'planejada', reschedules:0, pauses:0, nextAction:'Abrir as conversas e pedidos ainda sem resposta.', createdAt:Date.now(), moneyRequired:0, completedAt:null },
        { id:uid('task'), title:'Separar roupas e itens para amanhã', description:'Preparar tudo antes de dormir para não perder tempo pela manhã.', category:'organizacao', projectId:null, date:today, time:'21:45', deadline:today, importance:4, urgency:3, energy:'baixa', duration:10, status:'planejada', reschedules:0, pauses:0, nextAction:'Escolher a roupa e colocar em um lugar visível.', createdAt:Date.now(), moneyRequired:0, completedAt:null }
      ],
      routineDone: {},
      meals: [],
      recentFoods: [],
      water: [],
      weights: [],
      workouts: [],
      inventory: [
        { id:uid('food'), name:'Bolo', quantity:4, unit:'fatias', portions:4, calories:300, protein:4, location:'Casa', expires:'', low:false, cost:0, createdAt:Date.now() }
      ],
      shopping: [
        { id:uid('shop'), name:'Ovos', qty:'1 dúzia', priority:'essencial', estimated:0, bought:false },
        { id:uid('shop'), name:'Pão', qty:'1 pacote', priority:'essencial', estimated:0, bought:false },
        { id:uid('shop'), name:'Leite', qty:'2 litros', priority:'importante', estimated:0, bought:false },
        { id:uid('shop'), name:'Banana', qty:'1 penca', priority:'importante', estimated:0, bought:false },
        { id:uid('shop'), name:'Aveia', qty:'1 pacote', priority:'opcional', estimated:0, bought:false }
      ],
      accounts: [
        { id:'pessoal', name:'Pessoal', type:'pessoal', balance:0, updatedAt:Date.now() },
        { id:'trendwear', name:'Trendwear CNPJ', type:'empresa', balance:0, updatedAt:Date.now() },
        { id:'quadroja', name:'Quadro Já', type:'projeto', balance:0, updatedAt:Date.now() }
      ],
      bills: [],
      transactions: [],
      dailyReviews: [],
      weeklyReviews: [],
      gratitude: [],
      prayerRequests: [],
      projects: [
        {
          id:'trendwear', name:'Trendwear', description:'Operação presencial, clientes, produção, campanhas e entregas.', color:'#355c7d',
          milestones:[
            {id:uid('ms'), title:'Revisar clientes aguardando resposta', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Organizar campanhas ativas do Facebook', done:false, free:false, cost:0},
            {id:uid('ms'), title:'Mapear pedidos em produção e entregas', done:false, free:true, cost:0}
          ]
        },
        {
          id:'quadroja', name:'Quadro Já', description:'Linha do tempo para levantar capital e lançar o e-commerce.', color:'#b3261e',
          milestones:[
            {id:uid('ms'), title:'Levantar custos atualizados', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Definir capital inicial necessário', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Identificar tarefas gratuitas', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Criar conta no gateway', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Finalizar novas artes dos quadros', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Definir o primeiro lote', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Criar estrutura dos produtos', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Criar descrições e SEO', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Cadastrar produtos na loja', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Criar mockups e fotografias', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Configurar pagamentos e frete', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Criar publicações para lançamento', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Definir embalagens', done:false, free:false, cost:0},
            {id:uid('ms'), title:'Levantar dinheiro para o primeiro lote', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Produzir o primeiro lote', done:false, free:false, cost:0},
            {id:uid('ms'), title:'Revisar e lançar a loja', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Planejar coleção de canecas', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Levantar custo da prensa de caneca', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Levantar dinheiro para a prensa', done:false, free:true, cost:0},
            {id:uid('ms'), title:'Comprar prensa e testar canecas', done:false, free:false, cost:0}
          ]
        }
      ],
      notificationLog: {},
      notes: [],
      audit: []
    };
  }

  function loadData() {
    try {
      const defaults = createDefaultData();
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      const merged = {
        ...defaults,
        ...parsed,
        version: 6,
        profile:{...defaults.profile,...parsed.profile},
        settings:{...defaults.settings,...parsed.settings},
        focusSession: parsed.focusSession || null
      };
      if ((parsed.version||1) < 2) {
        merged.tasks = merged.tasks.filter(t => !(t.title==='Revisar pendências prioritárias da Trendwear' && t.status!=='concluida'));
      }
      if (!Array.isArray(merged.recentFoods)) merged.recentFoods=[];
      if (!Array.isArray(merged.meals)) merged.meals=[];
      if (!Array.isArray(merged.notes)) merged.notes=[];
      if (!merged.dayModes || typeof merged.dayModes!=='object') merged.dayModes={};
      if (!Array.isArray(merged.criticalProblems) || !merged.criticalProblems.length) merged.criticalProblems=defaults.criticalProblems;
      merged.criticalProblems=merged.criticalProblems.map(problem=>({
        id:problem.id||uid('problem'),
        title:problem.title||'Problema crítico',
        area:problem.area||'Pessoal',
        status:problem.status||'aberto',
        summary:problem.summary||'',
        nextActions:Array.isArray(problem.nextActions)?problem.nextActions.map(action=>({id:action.id||uid('problem-action'),title:action.title||'Próxima ação',done:Boolean(action.done),createdAt:Number(action.createdAt||Date.now()),completedAt:action.completedAt||null})):[],
        history:Array.isArray(problem.history)?problem.history:[],
        createdAt:Number(problem.createdAt||Date.now()),
        updatedAt:Number(problem.updatedAt||Date.now())
      }));
      if ((parsed.version||1) < 6) {
        const returnDate=new Date().getHours()>=18?localDate(addDays(new Date(),1)):todayKey();
        if (!merged.dayModes[returnDate]) merged.dayModes[returnDate]={mode:'recovery',reason:'Retomada após o impacto do bloqueio da inscrição estadual.',expected:'today',createdAt:Date.now(),updatedAt:Date.now(),returnRewarded:false};
      }
      merged.notes=merged.notes.map(note=>({
        id:note.id||uid('note'),
        content:String(note.content||note.text||'').trim(),
        pinned:Boolean(note.pinned),
        createdAt:Number(note.createdAt||Date.now()),
        updatedAt:Number(note.updatedAt||note.createdAt||Date.now())
      })).filter(note=>note.content);
      const cleanMealNumber=value=>Math.round(Number(value||0)*10)/10;
      merged.meals=merged.meals.map(meal=>{
        const items=Array.isArray(meal.items)?meal.items.map(item=>({
          id:item.id||uid('mealitem'),
          foodId:item.foodId||'',
          code:item.code||'',
          name:item.name||'Alimento sem nome',
          brand:item.brand||'',
          grams:Number(item.grams||0),
          calories:cleanMealNumber(item.calories||0),
          protein:cleanMealNumber(item.protein||0),
          carbs:cleanMealNumber(item.carbs||0),
          fat:cleanMealNumber(item.fat||0),
          source:item.source||'legacy'
        })):[];
        if(items.length){
          const totals=items.reduce((acc,item)=>({
            calories:cleanMealNumber(acc.calories+item.calories),
            protein:cleanMealNumber(acc.protein+item.protein),
            carbs:cleanMealNumber(acc.carbs+item.carbs),
            fat:cleanMealNumber(acc.fat+item.fat)
          }),{calories:0,protein:0,carbs:0,fat:0});
          return {...meal,items,...totals,itemCount:items.length};
        }
        return {...meal,items:[],itemCount:Number(meal.itemCount||0)};
      });
      return merged;
    } catch (error) {
      console.error(error);
      return createDefaultData();
    }
  }

  let data = loadData();
  let route = new URLSearchParams(location.search).get('view') || 'today';
  let modalState = null;
  let pinBuffer = '';
  let onboardingStep = 1;
  let lastRender = 0;
  let mealBuilder = null;
  let foodSearchTimer = null;
  let foodSearchAbort = null;

  function saveData() {
    data.profile.lastActive = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  async function hashText(text) {
    const bytes = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,'0')).join('');
  }

  function applyTheme() {
    let theme = data.profile.theme || 'auto';
    if (theme === 'auto') theme = new Date().getHours() >= 19 || new Date().getHours() < 6 ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#171513' : '#b3261e';
  }

  function navigate(view) {
    route = view;
    data.settings.moreView = view === 'more' ? 'menu' : data.settings.moreView;
    history.replaceState({},'',`${location.pathname}?view=${encodeURIComponent(view)}`);
    window.scrollTo({top:0,behavior:'smooth'});
    render();
  }

  function categoryChip(category) {
    const meta = CATEGORY_META[category] || CATEGORY_META.outros;
    return `<span class="chip"><span>${meta.icon}</span>${meta.label}</span>`;
  }

  function importanceLabel(n) {
    if (n >= 5) return 'Crítica';
    if (n >= 4) return 'Alta';
    if (n >= 3) return 'Normal';
    return 'Flexível';
  }

  function statusLabel(status) {
    return ({planejada:'Planejada',atual:'Atual','em-andamento':'Em andamento',pausada:'Pausada',reagendada:'Reagendada',engavetada:'Engavetada',bloqueada:'Bloqueada',concluida:'Concluída',cancelada:'Cancelada'}[status] || status);
  }

  function dayModeRecord(date=todayKey()) {
    const record=data.dayModes?.[date];
    return record && DAY_MODE_META[record.mode] ? record : {mode:'normal',reason:'',expected:'today',createdAt:null,updatedAt:null,returnRewarded:false};
  }

  function activeDayMode(date=todayKey()) { return dayModeRecord(date).mode; }

  function setDayMode(date,mode,reason='',expected='today') {
    if (!DAY_MODE_META[mode]) mode='normal';
    if (!data.dayModes) data.dayModes={};
    const previous=data.dayModes[date]||{};
    data.dayModes[date]={...previous,mode,reason:String(reason||'').trim(),expected,createdAt:previous.createdAt||Date.now(),updatedAt:Date.now(),returnRewarded:Boolean(previous.returnRewarded&&mode==='recovery')};
    saveData();
  }

  function isEssentialRoutine(item) {
    return item.type==='routine' && (CRISIS_ESSENTIAL_CATEGORIES.has(item.category) || FIXED_COMMITMENT_CATEGORIES.has(item.category) || item.background || item.special==='trendwear-review' || item.id.includes('routine_leave_') || item.id.includes('routine_ready_'));
  }

  function modeFilteredItems(date,items=dayItems(date)) {
    const mode=activeDayMode(date);
    if (mode==='normal') return items;
    const routines=items.filter(item=>item.type==='routine');
    const tasks=items.filter(item=>item.type==='task' && !item.done && !['cancelada','bloqueada','engavetada'].includes(item.status));
    const taskRank=(a,b)=>(b.status==='em-andamento')-(a.status==='em-andamento') || (b.importance+b.urgency)-(a.importance+a.urgency) || minutesOf(a.time)-minutesOf(b.time);
    if (mode==='crisis') {
      const keptRoutines=routines.filter(isEssentialRoutine);
      const selectedTasks=tasks.filter(t=>t.status==='em-andamento'||t.importance>=5).sort(taskRank).slice(0,1);
      return [...keptRoutines,...selectedTasks].sort((a,b)=>minutesOf(a.time)-minutesOf(b.time));
    }
    if (mode==='overloaded') {
      const keptRoutines=routines.filter(item=>isEssentialRoutine(item)||item.category==='academia'||item.id.includes('routine_prepare_'));
      const selectedTasks=tasks.filter(t=>t.importance>=4||t.status==='em-andamento').sort(taskRank).slice(0,2);
      return [...keptRoutines,...selectedTasks].sort((a,b)=>minutesOf(a.time)-minutesOf(b.time));
    }
    const keptRoutines=routines.filter(item=>isEssentialRoutine(item)||item.category==='academia'||item.id.includes('routine_prepare_'));
    const selectedTasks=tasks.filter(t=>t.category!=='quadroja'||t.importance>=5).sort(taskRank).slice(0,2);
    return [...keptRoutines,...selectedTasks].sort((a,b)=>minutesOf(a.time)-minutesOf(b.time));
  }

  function protectedItemCount(date=todayKey()) {
    if (activeDayMode(date)==='normal') return 0;
    const all=dayItems(date).filter(item=>!item.done&&!item.background);
    const visible=new Set(modeFilteredItems(date).map(item=>item.id));
    return all.filter(item=>!visible.has(item.id)).length;
  }

  function openCriticalProblem() {
    return (data.criticalProblems||[]).find(problem=>problem.status!=='resolvido') || null;
  }

  function problemNextAction(problem=openCriticalProblem()) {
    return problem?.nextActions?.find(action=>!action.done) || null;
  }

  function modeBannerHTML() {
    const record=dayModeRecord();
    const meta=DAY_MODE_META[record.mode];
    const protectedCount=protectedItemCount();
    const problem=openCriticalProblem();
    const nextAction=problemNextAction(problem);
    return `<section class="day-mode-card ${meta.className}">
      <div class="day-mode-head"><div><span class="day-mode-icon">${meta.icon}</span><div><small>Modo do dia</small><strong>${meta.title}</strong></div></div><button class="btn compact" data-action="open-day-mode">Alterar</button></div>
      <p>${escapeHTML(meta.message)}</p>
      ${record.reason?`<div class="day-mode-reason">${escapeHTML(record.reason)}</div>`:''}
      ${protectedCount?`<div class="protected-count">🛡️ ${protectedCount} atividade${protectedCount===1?'':'s'} protegida${protectedCount===1?'':'s'} hoje, sem penalização.</div>`:''}
      ${problem&&record.mode!=='normal'?`<button class="critical-problem-mini" data-action="open-critical-problem" data-id="${problem.id}"><span>🔴</span><div><small>Problema crítico aberto</small><strong>${escapeHTML(problem.title)}</strong>${nextAction?`<p>Próximo passo: ${escapeHTML(nextAction.title)}</p>`:''}</div><b>›</b></button>`:''}
    </section>`;
  }

  function routineItemsFor(dateString) {
    const date = parseLocalDate(dateString);
    const day = date.getDay();
    const common = [
      { id:`routine_wake_${dateString}`, title:'Levantar e iniciar a manhã', time:'06:00', end:'06:05', category:'sono', fixed:true, nextAction:'Levante, vá até o outro quarto e comece a sequência da manhã.' },
      { id:`routine_watermorning_${dateString}`, title:'Beber o primeiro copo de água', time:'06:06', end:'06:10', category:'agua', fixed:true, nextAction:'Beba um copo de 250 ml.' },
      { id:`routine_devotional_${dateString}`, title:'Devocional da manhã', time:'06:10', end:'06:20', category:'igreja', fixed:true, nextAction:'Leia o versículo e registre um motivo de gratidão.' },
      { id:`routine_lightmeal_${dateString}`, title:'Comer algo leve antes de sair', time:'06:20', end:'06:28', category:'alimentacao', fixed:true, nextAction:'Veja o que está disponível e registre a refeição.' },
      { id:`routine_ready_${dateString}`, title:'Banho e preparação', time:'06:28', end:'06:48', category:'organizacao', fixed:true, nextAction:'Use a roupa e os itens separados na noite anterior.' },
      { id:`routine_leave_${dateString}`, title:'Sair para a Trendwear', time:'06:50', end:'07:00', category:'trendwear', fixed:true, nextAction:'Confira carteira, chave, celular e o que precisa levar.' }
    ];
    if (day >= 1 && day <= 5) {
      common.push(
        { id:`routine_work_${dateString}`, title:'Expediente Trendwear', time:'07:00', end: day===5?'16:00':'17:00', category:'trendwear', fixed:true, background:true, nextAction:'O expediente é um contexto contínuo. Execute as pequenas pendências cadastradas, uma de cada vez.' },
        { id:`routine_trend_review_${dateString}`, title:'Revisar e cadastrar pendências da Trendwear', time:'07:05', end:'07:20', category:'trendwear', fixed:true, special:'trendwear-review', nextAction:'Abra o painel, liste o que apareceu e escolha no máximo três prioridades reais.' },
        { id:`routine_breakfast_${dateString}`, title:'Café da manhã na Trendwear', time:'09:00', end:'09:15', category:'alimentacao', fixed:true, nextAction:'Registre o que comeu e tente reforçar além de pão com café.' },
        { id:`routine_lunch_${dateString}`, title:'Almoço', time:'12:15', end:'13:15', category:'alimentacao', fixed:true, nextAction:'Registre o prato como leve, normal ou reforçado.' },
        { id:`routine_snack_${dateString}`, title:'Lanche da tarde', time:'15:30', end:'15:45', category:'alimentacao', fixed:true, nextAction:'Escolha um lanche disponível e registre.' }
      );
      if (day===5) common.push({ id:`routine_shop_${dateString}`, title:'Revisar compras da semana', time:'16:30', end:'16:45', category:'compras', fixed:true, nextAction:'Confira primeiro o saldo pessoal e os itens essenciais.' });
      common.push({ id:`routine_eveningmeal_${dateString}`, title:'Refeição ao chegar em casa', time:'18:00', end:'18:20', category:'alimentacao', fixed:true, nextAction:'Veja quanto falta para a meta de calorias.' });
    }
    if (day===1 || day===3 || day===5) {
      common.push({ id:`routine_gym_${dateString}`, title:'Academia', time:day===5?'17:15':'18:20', end:day===5?'18:00':'19:05', category:'academia', fixed:true, nextAction:'Prepare água e inicie um treino de aproximadamente 45 minutos.' });
    }
    if (day===1 || day===3) {
      common.push({ id:`routine_japanese_${dateString}`, title:'Aula de japonês', time:'21:00', end:'22:00', category:'japones', fixed:true, nextAction:'Separe o material alguns minutos antes.' });
    }
    if (day===2) common.push({ id:`routine_church_${dateString}`, title:'Igreja', time:'19:30', end:'21:30', category:'igreja', fixed:true, nextAction:'Comece a se preparar com antecedência.' });
    if (day===0) common.push({ id:`routine_church_${dateString}`, title:'Igreja', time:'19:00', end:'21:00', category:'igreja', fixed:true, nextAction:'Comece a se preparar com antecedência.' });
    if (day===6) common.push({ id:`routine_clean_${dateString}`, title:'Organização e limpeza da casa', time:'09:00', end:'10:30', category:'organizacao', fixed:true, nextAction:'Comece pelo ambiente mais visível.' });
    common.push({ id:`routine_dinner_${dateString}`, title:'Última refeição planejada', time:'20:30', end:'20:50', category:'alimentacao', fixed:true, nextAction:'Confira as calorias restantes e escolha uma opção possível.' });
    const sleepTime = (day===1 || day===3) ? '22:45' : '22:15';
    const prep = minutesOf(sleepTime)-30;
    common.push({ id:`routine_prepare_${dateString}`, title:'Preparar o dia seguinte', time:`${pad(Math.floor(prep/60))}:${pad(prep%60)}`, end:sleepTime, category:'organizacao', fixed:true, nextAction:'Separe roupa, itens, alimentação e confira a agenda.' });
    common.push({ id:`routine_sleep_${dateString}`, title:'Dormir', time:sleepTime, end:'23:59', category:'sono', fixed:true, nextAction:'Coloque o celular para carregar e encerre o dia.' });
    return common.sort((a,b)=>minutesOf(a.time)-minutesOf(b.time));
  }

  function isRoutineDone(id,date=todayKey()) { return Boolean(data.routineDone[date]?.[id]); }
  function setRoutineDone(id,date=todayKey(),done=true) {
    if (!data.routineDone[date]) data.routineDone[date] = {};
    data.routineDone[date][id] = done;
    saveData();
  }

  function tasksForDate(date) {
    return data.tasks.filter(t => t.date === date && !['cancelada'].includes(t.status)).sort((a,b)=>minutesOf(a.time)-minutesOf(b.time));
  }

  function dayItems(date) {
    const routines = routineItemsFor(date).map(r => ({...r, type:'routine', done:isRoutineDone(r.id,date), importance: r.category==='sono'||r.category==='alimentacao'?5:4, duration: Math.max(5,minutesOf(r.end)-minutesOf(r.time)), status:isRoutineDone(r.id,date)?'concluida':'planejada'}));
    const tasks = tasksForDate(date).map(t => ({...t,type:'task',done:t.status==='concluida'}));
    return [...routines,...tasks].sort((a,b)=>minutesOf(a.time)-minutesOf(b.time));
  }

  function currentAndNext() {
    const date = todayKey();
    const items = modeFilteredItems(date).filter(i=>!i.done && !i.background && !['cancelada','pausada','bloqueada','engavetada'].includes(i.status));
    const now = nowMinutes();
    const fixedNow = items.find(i => i.type==='routine' && minutesOf(i.time) <= now && minutesOf(i.end || i.time)+20 >= now);
    const activeTask = items.find(i => i.type==='task' && i.status==='em-andamento');
    const timedTask = items.find(i => i.type==='task' && minutesOf(i.time) <= now && minutesOf(i.time)+20 >= now);
    const overdueTasks = items.filter(i=>i.type==='task' && minutesOf(i.time)<now)
      .sort((a,b)=>(b.importance+b.urgency)-(a.importance+a.urgency) || minutesOf(a.time)-minutesOf(b.time));
    let current = fixedNow || activeTask || timedTask || overdueTasks[0];
    if (!current) current = items.find(i => minutesOf(i.time) >= now) || items[0];
    const idx = items.findIndex(i=>i.id===current?.id);
    return { current, next: idx>=0 ? items.slice(idx+1,idx+4) : items.slice(0,3) };
  }


  function focusSecondsLeft(session=data.focusSession) {
    if (!session) return 0;
    const stored = Math.max(0, Number(session.remainingSeconds ?? session.durationSeconds ?? 0));
    if (!session.running || !session.startedAt) return stored;
    return Math.max(0, stored - Math.floor((Date.now()-session.startedAt)/1000));
  }

  function focusItem(session=data.focusSession) {
    if (!session) return null;
    if (session.type==='task') return data.tasks.find(t=>t.id===session.id) || session.itemSnapshot || null;
    return dayItems(session.date||todayKey()).find(i=>i.id===session.id) || session.itemSnapshot || null;
  }

  function focusClockText(seconds=focusSecondsLeft()) {
    const safe=Math.max(0,Math.floor(seconds));
    return `${pad(Math.floor(safe/60))}:${pad(safe%60)}`;
  }

  function stopFocusSession({clear=false}={}) {
    if (!data.focusSession) return;
    if (clear) data.focusSession=null;
    else {
      data.focusSession.remainingSeconds=focusSecondsLeft();
      data.focusSession.running=false;
      data.focusSession.startedAt=null;
    }
    saveData();
  }

  function renderFocusDock() {
    const session=data.focusSession;
    if (!session) return '';
    const item=focusItem(session);
    if (!item) return '';
    const seconds=focusSecondsLeft(session);
    const state=seconds<=0?'Tempo encerrado':session.running?'Foco em andamento':'Foco pausado';
    return `<div class="focus-dock" data-action="open-active-focus" role="button" tabindex="0" aria-label="Abrir foco atual">
      <div class="focus-dock-main"><span class="focus-pulse ${session.running&&seconds>0?'active':''}"></span><div><small>${state}</small><strong>${escapeHTML(item.title)}</strong></div></div>
      <div class="focus-dock-time" data-focus-dock-clock>${focusClockText(seconds)}</div>
    </div>`;
  }

  function trendwearTasksFor(date=todayKey()) {
    return data.tasks.filter(t=>t.category==='trendwear' && t.date===date && !['concluida','cancelada'].includes(t.status))
      .sort((a,b)=>(b.importance+b.urgency)-(a.importance+a.urgency) || minutesOf(a.time)-minutesOf(b.time));
  }

  function trendwearShiftFor(date=todayKey()) {
    return routineItemsFor(date).find(i=>i.id===`routine_work_${date}`);
  }

  function renderTrendwearShiftCard() {
    const date=todayKey();
    const shift=trendwearShiftFor(date);
    if (!shift) return '';
    const pending=trendwearTasksFor(date);
    const running=pending.filter(t=>t.status==='em-andamento').length;
    return `<div class="card trendwear-shift">
      <div class="trendwear-shift-head"><div><div class="eyebrow">Expediente contínuo</div><h2>Trendwear · ${shift.time}–${shift.end}</h2><p>O expediente não é uma tarefa gigante. Ele contém pequenas pendências executadas ao longo do dia.</p></div><span class="chip ${pending.length?'warn':'good'}">${pending.length} pendência${pending.length===1?'':'s'}</span></div>
      ${running?`<div class="notice" style="margin:10px 0">${running} tarefa${running===1?' está':'s estão'} em andamento agora.</div>`:''}
      <form id="trendwear-quick-form" class="capture trendwear-capture"><input name="title" autocomplete="off" placeholder="Ex.: responder cliente João"><button aria-label="Adicionar pendência">＋</button></form>
      <div class="trendwear-mini-list">${pending.slice(0,3).map(t=>`<button class="trendwear-mini" data-open-item="${t.id}" data-type="task"><span>${escapeHTML(t.title)}</span><small>${t.duration} min · ${statusLabel(t.status)}</small></button>`).join('') || '<div class="metric-sub">Nenhuma pendência cadastrada para hoje.</div>'}</div>
      <button class="btn soft full" data-action="open-trendwear-board" style="margin-top:10px">Revisar todas as pendências</button>
    </div>`;
  }

  function dailyWater(date=todayKey()) { return sum(data.water.filter(w=>w.date===date), w=>w.amount); }
  function dailyCalories(date=todayKey()) { return sum(data.meals.filter(m=>m.date===date), m=>m.calories); }
  function completedToday(date=todayKey()) {
    const taskCount = data.tasks.filter(t=>t.status==='concluida' && t.completedAt && localDate(new Date(t.completedAt))===date).length;
    const routineCount = Object.values(data.routineDone[date]||{}).filter(Boolean).length;
    return taskCount + routineCount;
  }


  const normalizeFoodText = value => String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const round1 = value => Math.round(Number(value||0)*10)/10;
  const foodForGrams = (food, grams) => {
    const factor=Math.max(0,Number(grams||0))/100;
    return {calories:round1(food.kcal*factor),protein:round1(food.protein*factor),carbs:round1(food.carbs*factor),fat:round1(food.fat*factor)};
  };
  const mealBuilderTotals = () => (mealBuilder?.items||[]).reduce((acc,item)=>({
    calories:round1(acc.calories+Number(item.calories||0)),
    protein:round1(acc.protein+Number(item.protein||0)),
    carbs:round1(acc.carbs+Number(item.carbs||0)),
    fat:round1(acc.fat+Number(item.fat||0))
  }),{calories:0,protein:0,carbs:0,fat:0});

  function defaultMealName() {
    const hour=new Date().getHours();
    if(hour<8)return 'Refeição antes de sair';
    if(hour<11)return 'Café da manhã';
    if(hour<14)return 'Almoço';
    if(hour<18)return 'Lanche da tarde';
    if(hour<21)return 'Jantar';
    return 'Ceia';
  }

  function resetMealBuilder(existingMeal=null) {
    const now=`${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`;
    mealBuilder={
      editingMealId:existingMeal?.id||'',
      name:existingMeal?.name||defaultMealName(),
      time:existingMeal?.time||now,
      query:'',results:[],selected:null,grams:100,
      editingItemIndex:null,
      items:Array.isArray(existingMeal?.items)?existingMeal.items.map(item=>({...item})):[],
      loading:false,error:'',manual:false
    };
  }

  function mealItemAsFood(item) {
    const grams=Math.max(1,Number(item?.grams||100));
    const factor=100/grams;
    return {
      id:item?.foodId||item?.id||uid('foodref'),code:item?.code||'',name:item?.name||'Alimento',brand:item?.brand||'',
      kcal:round1(Number(item?.calories||0)*factor),protein:round1(Number(item?.protein||0)*factor),
      carbs:round1(Number(item?.carbs||0)*factor),fat:round1(Number(item?.fat||0)*factor),
      source:item?.source||'saved'
    };
  }

  function beginMealItemEdit(index) {
    if(!mealBuilder||!Number.isInteger(index)||!mealBuilder.items[index])return;
    const item=mealBuilder.items[index];
    mealBuilder.selected=mealItemAsFood(item);
    mealBuilder.grams=Math.max(1,Number(item.grams||100));
    mealBuilder.editingItemIndex=index;
    mealBuilder.query='';mealBuilder.results=[];mealBuilder.manual=false;
  }

  function recalculateMeal(meal) {
    const items=Array.isArray(meal?.items)?meal.items:[];
    const totals=items.reduce((acc,item)=>({
      calories:round1(acc.calories+Number(item.calories||0)),protein:round1(acc.protein+Number(item.protein||0)),
      carbs:round1(acc.carbs+Number(item.carbs||0)),fat:round1(acc.fat+Number(item.fat||0))
    }),{calories:0,protein:0,carbs:0,fat:0});
    Object.assign(meal,totals,{itemCount:items.length,updatedAt:Date.now()});
    return meal;
  }

  function saveMealBuilder() {
    if(!mealBuilder?.items?.length){showToast('Adicione pelo menos um alimento.');return false;}
    const totals=mealBuilderTotals();
    const items=mealBuilder.items.map(i=>({...i,id:i.id||uid('mealitem')}));
    const name=mealBuilder.name.trim()||defaultMealName();
    if(mealBuilder.editingMealId){
      const meal=data.meals.find(m=>m.id===mealBuilder.editingMealId);
      if(!meal){showToast('A refeição que você tentou editar não foi encontrada.');return false;}
      Object.assign(meal,{time:mealBuilder.time,name,...totals,itemCount:items.length,items,updatedAt:Date.now()});
      saveData();closeModal();render();showToast(`Refeição atualizada com ${items.length} alimento${items.length===1?'':'s'}.`);return true;
    }
    data.meals.push({id:uid('meal'),date:todayKey(),time:mealBuilder.time,name,...totals,itemCount:items.length,items,createdAt:Date.now()});
    saveData();closeModal();render();showToast(`Refeição salva com ${items.length} alimento${items.length===1?'':'s'} e ${totals.calories} kcal.`);return true;
  }

  function recentFoodCatalog() {
    return (data.recentFoods||[]).map(f=>({...f,source:'recent'}));
  }

  function localFoodSearch(query) {
    const q=normalizeFoodText(query);
    if(q.length<2)return [];
    const all=[...recentFoodCatalog(),...COMMON_FOODS];
    const seen=new Set();
    return all.filter(food=>{
      const hay=normalizeFoodText(`${food.name} ${food.brand||''}`);
      if(!hay.includes(q))return false;
      const key=normalizeFoodText(`${food.name}_${food.brand||''}`);
      if(seen.has(key))return false;
      seen.add(key);return true;
    }).sort((a,b)=>{
      const an=normalizeFoodText(a.name),bn=normalizeFoodText(b.name);
      const aStart=an.startsWith(q)?0:1,bStart=bn.startsWith(q)?0:1;
      return aStart-bStart || (a.source==='recent'?-1:0) - (b.source==='recent'?-1:0) || an.localeCompare(bn);
    }).slice(0,12);
  }

  function parseOpenFoodFactsProduct(product) {
    const n=product?.nutriments||{};
    let kcal=Number(n['energy-kcal_100g']);
    if(!Number.isFinite(kcal)||kcal<=0){const kj=Number(n.energy_100g);kcal=Number.isFinite(kj)&&kj>0?kj/4.184:0;}
    const name=String(product?.product_name_pt||product?.product_name||'').trim();
    if(!name||!Number.isFinite(kcal)||kcal<=0)return null;
    return {
      id:`off_${product.code||uid('off')}`,
      code:product.code||'',
      name,
      brand:String(product.brands||'Produto cadastrado').split(',')[0].trim(),
      kcal:round1(kcal),
      protein:round1(Number(n.proteins_100g)||0),
      carbs:round1(Number(n.carbohydrates_100g)||0),
      fat:round1(Number(n.fat_100g)||0),
      image:product.image_front_small_url||'',
      source:'openfoodfacts'
    };
  }

  function foodResultHTML(food,index) {
    const source=food.source==='openfoodfacts'?'Open Food Facts':food.source==='recent'?'Usado recentemente':'Base rápida';
    return `<button type="button" class="food-result" data-food-result-index="${index}">
      <div class="food-result-image">${food.image?`<img src="${escapeHTML(food.image)}" alt="">`:'🍽️'}</div>
      <div class="food-result-main"><strong>${escapeHTML(food.name)}</strong><small>${escapeHTML(food.brand||source)} · ${source}</small><span>${round1(food.kcal)} kcal · P ${round1(food.protein)} g · C ${round1(food.carbs)} g · G ${round1(food.fat)} g por 100 g</span></div>
    </button>`;
  }

  function foodSearchResultsHTML() {
    if(!mealBuilder)return '';
    if(normalizeFoodText(mealBuilder.query).length<2)return '<div class="food-search-hint">Digite pelo menos duas letras. Exemplos: arroz, pão, banana ou o nome de uma marca.</div>';
    const list=mealBuilder.results||[];
    return `${list.map(foodResultHTML).join('')}${mealBuilder.loading?'<div class="food-search-state">Pesquisando produtos e marcas…</div>':''}${mealBuilder.error?`<div class="food-search-state warn">${escapeHTML(mealBuilder.error)}</div>`:''}${!mealBuilder.loading&&!list.length?'<div class="food-search-state">Nenhum resultado. Use a inclusão manual abaixo.</div>':''}`;
  }

  function selectedFoodHTML() {
    if(!mealBuilder?.selected)return '';
    const food=mealBuilder.selected;
    const calc=foodForGrams(food,mealBuilder.grams);
    return `<div class="selected-food-card">
      <div class="selected-food-title"><div><small>Selecionado</small><strong>${escapeHTML(food.name)}</strong><span>${escapeHTML(food.brand||'')}</span></div><button type="button" class="small-icon-btn" data-action="clear-selected-food">×</button></div>
      <div class="field"><label>Quantidade em gramas</label><div class="grams-input"><input id="meal-food-grams" inputmode="decimal" type="number" min="1" step="1" value="${mealBuilder.grams}"><span>g</span></div></div>
      <div class="nutrition-preview" id="meal-nutrition-preview">
        <div><strong>${calc.calories}</strong><span>kcal</span></div><div><strong>${calc.protein}</strong><span>proteína</span></div><div><strong>${calc.carbs}</strong><span>carboidrato</span></div><div><strong>${calc.fat}</strong><span>gordura</span></div>
      </div>
      <button type="button" class="btn primary full" data-action="add-selected-food">${Number.isInteger(mealBuilder.editingItemIndex)?'Salvar alteração do alimento':'Adicionar à refeição'}</button>
    </div>`;
  }

  function mealItemsHTML() {
    if(!mealBuilder)return '';
    const totals=mealBuilderTotals();
    return `<div class="meal-builder-items" id="meal-builder-items">
      <div class="meal-builder-head"><div><h3>Alimentos adicionados</h3><small>${mealBuilder.items.length?`${mealBuilder.items.length} item${mealBuilder.items.length===1?'':'s'} será${mealBuilder.items.length===1?'':'ão'} salvo${mealBuilder.items.length===1?'':'s'} junto${mealBuilder.items.length===1?'':'s'}.`:'Nenhum alimento adicionado ainda.'}</small></div><span>${mealBuilder.items.length}</span></div>
      ${mealBuilder.items.length?mealBuilder.items.map((item,index)=>`<div class="meal-builder-item ${mealBuilder.editingItemIndex===index?'editing':''}"><div class="meal-item-index">${index+1}</div><div class="meal-builder-item-main"><strong>${escapeHTML(item.name)}</strong>${item.brand?`<span>${escapeHTML(item.brand)}</span>`:''}<small>${item.grams} g · ${item.calories} kcal · P ${item.protein} g · C ${item.carbs} g · G ${item.fat} g</small></div><div class="meal-builder-item-actions"><button type="button" class="btn compact soft" data-edit-meal-item="${index}">Editar</button><button type="button" class="small-icon-btn" aria-label="Remover ${escapeHTML(item.name)}" data-remove-meal-item="${index}">×</button></div></div>`).join(''):'<div class="food-search-hint">Pesquise, escolha a quantidade e toque em “Adicionar à refeição”. Você pode incluir quantos alimentos precisar.</div>'}
      <div class="meal-total"><div><span>Total</span><strong>${totals.calories} kcal</strong></div><div><span>Proteína</span><strong>${totals.protein} g</strong></div><div><span>Carboidrato</span><strong>${totals.carbs} g</strong></div><div><span>Gordura</span><strong>${totals.fat} g</strong></div></div>
    </div>`;
  }

  function mealDetailItemsHTML(meal) {
    const items=Array.isArray(meal?.items)?meal.items:[];
    if(!items.length)return `<div class="notice">Este registro antigo possui apenas o total da refeição. Os alimentos individuais não foram salvos naquela versão.</div>`;
    return `<div class="meal-detail-list">${items.map((item,index)=>`<div class="meal-detail-item"><div class="meal-item-index">${index+1}</div><div><strong>${escapeHTML(item.name)}</strong>${item.brand?`<span>${escapeHTML(item.brand)}</span>`:''}<small>${Number(item.grams||0)} g</small></div><div class="meal-detail-kcal"><strong>${round1(item.calories)} kcal</strong><small>P ${round1(item.protein)} · C ${round1(item.carbs)} · G ${round1(item.fat)}</small><div class="meal-detail-item-actions"><button type="button" class="btn compact soft" data-action="edit-saved-meal-item" data-id="${meal.id}" data-index="${index}">Editar</button><button type="button" class="btn compact ghost danger-text" data-action="delete-saved-meal-item" data-id="${meal.id}" data-index="${index}">Excluir</button></div></div></div>`).join('')}</div>`;
  }

  function updateFoodSearchResults() {
    const el=document.getElementById('food-search-results');if(el)el.innerHTML=foodSearchResultsHTML();
  }

  function updateSelectedFoodPreview() {
    const el=document.getElementById('meal-selected-food');if(el)el.innerHTML=selectedFoodHTML();
  }

  async function remoteFoodSearch(query) {
    if(foodSearchAbort)foodSearchAbort.abort();
    const controller=new AbortController();
    foodSearchAbort=controller;
    const requestedQuery=normalizeFoodText(query);
    if(!mealBuilder)return;
    mealBuilder.loading=true;mealBuilder.error='';updateFoodSearchResults();
    try {
      const params=new URLSearchParams({search_terms:query,search_simple:'1',action:'process',json:'1',page_size:'15',lc:'pt',cc:'br',fields:'code,product_name,product_name_pt,brands,nutriments,image_front_small_url'});
      const response=await fetch(`https://world.openfoodfacts.org/cgi/search.pl?${params.toString()}`,{signal:controller.signal,headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error('Falha na pesquisa');
      const payload=await response.json();
      if(!mealBuilder||normalizeFoodText(mealBuilder.query)!==requestedQuery)return;
      const remote=(payload.products||[]).map(parseOpenFoodFactsProduct).filter(Boolean);
      const existing=new Set(mealBuilder.results.map(f=>normalizeFoodText(`${f.name}_${f.brand||''}`)));
      remote.forEach(food=>{const key=normalizeFoodText(`${food.name}_${food.brand||''}`);if(!existing.has(key)){mealBuilder.results.push(food);existing.add(key);}});
    } catch(error) {
      if(error.name!=='AbortError'&&mealBuilder&&normalizeFoodText(mealBuilder.query)===requestedQuery)mealBuilder.error=navigator.onLine?'Não consegui consultar a base online. Os alimentos locais continuam disponíveis.':'Sem internet. Pesquisando apenas na base local e nos itens recentes.';
    } finally {
      if(mealBuilder&&normalizeFoodText(mealBuilder.query)===requestedQuery){mealBuilder.loading=false;updateFoodSearchResults();}
    }
  }

  function scheduleFoodSearch(query) {
    if(!mealBuilder)return;
    mealBuilder.query=query;mealBuilder.results=localFoodSearch(query);mealBuilder.error='';mealBuilder.loading=false;updateFoodSearchResults();
    clearTimeout(foodSearchTimer);
    if(normalizeFoodText(query).length>=2)foodSearchTimer=setTimeout(()=>remoteFoodSearch(query),500);
  }

  function rememberFood(food) {
    const clean={id:food.id||uid('foodref'),code:food.code||'',name:food.name,brand:food.brand||'',kcal:Number(food.kcal||0),protein:Number(food.protein||0),carbs:Number(food.carbs||0),fat:Number(food.fat||0),image:food.image||'',source:food.source||'recent'};
    const key=normalizeFoodText(`${clean.name}_${clean.brand}`);
    data.recentFoods=[clean,...(data.recentFoods||[]).filter(f=>normalizeFoodText(`${f.name}_${f.brand}`)!==key)].slice(0,30);
  }


  function sortedNotes() {
    return [...(data.notes||[])].sort((a,b)=>Number(b.pinned)-Number(a.pinned) || Number(b.updatedAt||0)-Number(a.updatedAt||0));
  }

  function noteTimeText(note) {
    const date=new Date(note.updatedAt||note.createdAt||Date.now());
    const sameDay=localDate(date)===todayKey();
    return `${sameDay?'Hoje':formatDate(localDate(date))} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function noteTitle(content) {
    const first=String(content||'').trim().split(/\n+/)[0]||'Anotação';
    return first.length>62?`${first.slice(0,59)}…`:first;
  }

  function renderQuickNotesButton() {
    const count=(data.notes||[]).length;
    return `<button class="quick-notes-fab ${data.focusSession?'with-focus':''}" data-action="open-notes" aria-label="Abrir bloco de notas" title="Bloco de notas">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.75 3.75h8.5a2 2 0 0 1 2 2v12.5a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2V5.75a2 2 0 0 1 2-2Z"/><path d="M8 8h6.5M8 11.5h6.5M8 15h4.5M8 2v3.5M14 2v3.5"/></svg>
      ${count?`<span class="quick-notes-badge">${count>99?'99+':count}</span>`:''}
    </button>`;
  }


  function renderShell(content, active=route) {
    const nav = [
      ['today','⌂','Hoje'],['agenda','▦','Agenda'],['add','＋','Adicionar'],['projects','◇','Projetos'],['more','☰','Mais']
    ];
    return `
      <div class="app-shell">
        <aside class="desktop-sidebar">
          <div class="desktop-brand"><span>R</span><span>ROTINA</span></div>
          <nav class="desktop-nav">
            ${nav.map(([v,i,l])=>`<button data-nav="${v}" class="${active===v?'active':''}">${i}&nbsp;&nbsp; ${l}</button>`).join('')}
          </nav>
          <div class="desktop-foot">Cérebro auxiliar pessoal<br>Dados salvos neste aparelho.</div>
        </aside>
        <main class="main-content">${content}</main>
        ${renderFocusDock()}
        ${renderQuickNotesButton()}
        <nav class="bottom-nav" aria-label="Navegação principal">
          ${nav.map(([v,i,l])=>`<button data-nav="${v}" class="nav-btn ${active===v?'active':''} ${v==='add'?'add-main':''}"><span class="nav-icon">${i}</span><span>${l}</span></button>`).join('')}
        </nav>
      </div>`;
  }

  function renderOnboarding() {
    const steps = 3;
    let body = '';
    if (onboardingStep === 1) {
      body = `
        <div class="logo-mark">R</div>
        <div class="eyebrow">Seu cérebro auxiliar</div>
        <h1>Vamos deixar seu dia mais claro.</h1>
        <p>O aplicativo já vem com sua rotina, Trendwear, Quadro Já, refeições, água, academia, igreja e japonês. Você poderá mudar tudo depois.</p>
        <div class="notice">A primeira versão salva os dados no próprio aparelho e funciona offline. Use a exportação de backup regularmente.</div>
        <button class="btn primary full" data-onboard-next style="margin-top:18px">Começar configuração</button>`;
    } else if (onboardingStep === 2) {
      body = `
        <div class="eyebrow">Proteção local</div>
        <h1>Crie seu PIN</h1>
        <p>Escolha quatro ou seis números. Este PIN protege o acesso neste aparelho.</p>
        <form id="onboard-pin" class="form-grid">
          <div class="field"><label>Seu nome</label><input name="name" value="${escapeHTML(data.profile.name)}" required></div>
          <div class="field"><label>Novo PIN</label><input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}|[0-9]{6}" maxlength="6" placeholder="4 ou 6 números" required></div>
          <div class="field"><label>Confirmar PIN</label><input name="confirm" type="password" inputmode="numeric" maxlength="6" required></div>
          <button class="btn primary full" type="submit">Salvar PIN</button>
        </form>`;
    } else {
      body = `
        <div class="logo-mark">✓</div>
        <div class="eyebrow">Tudo preparado</div>
        <h1>Seu dia já está montado.</h1>
        <p>Comece pela tela Hoje. Registre água e refeições, conclua uma tarefa de cada vez e ajuste o que não funcionar.</p>
        <div class="card-flat"><strong>Importante:</strong><p style="margin:6px 0 0;color:var(--muted)">O despertador com QR Code ficou desativado por enquanto, como solicitado.</p></div>
        <button class="btn primary full" data-onboard-finish style="margin-top:18px">Abrir meu dia</button>`;
    }
    document.getElementById('app').innerHTML = `<div class="onboarding"><div class="card onboard-card"><div class="onboard-progress">${Array.from({length:steps},(_,i)=>`<span class="${i<onboardingStep?'done':''}"></span>`).join('')}</div>${body}</div></div>`;
  }

  function renderLock() {
    document.getElementById('app').innerHTML = `
      <div class="lock-screen"><div class="card lock-card">
        <div class="logo-mark">R</div>
        <div class="eyebrow">ROTINA</div>
        <h1>Olá, ${escapeHTML(data.profile.name)}.</h1>
        <p style="color:var(--muted)">Digite seu PIN para continuar.</p>
        <div class="pin-dots">${Array.from({length:data.profile.pinHashLength||4},(_,i)=>`<span class="pin-dot ${i<pinBuffer.length?'filled':''}"></span>`).join('')}</div>
        <div class="pin-pad">
          ${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="pin-key" data-pin="${n}">${n}</button>`).join('')}
          <button class="pin-key" data-pin-clear>⌫</button><button class="pin-key" data-pin="0">0</button><button class="pin-key" data-pin-submit>✓</button>
        </div>
        <button class="btn ghost compact" data-reset-pin style="margin-top:18px">Esqueci o PIN</button>
      </div></div>`;
  }

  function renderToday() {
    const now = new Date();
    const {current,next} = currentAndNext();
    const water = dailyWater();
    const calories = dailyCalories();
    const waterPct = clamp((water/data.profile.waterTarget)*100,0,100);
    const calPct = clamp((calories/data.profile.calorieTarget)*100,0,100);
    const devo = DEVOTIONALS[(Math.floor(parseLocalDate(todayKey()).getTime()/86400000)) % DEVOTIONALS.length];
    const done = completedToday();
    const currentMeta = current ? CATEGORY_META[current.category] || CATEGORY_META.outros : CATEGORY_META.outros;
    const dayMode=activeDayMode();
    const dayModeMeta=DAY_MODE_META[dayMode];
    const currentCard = current ? `
      <div class="card hero-task" style="border-top-color:${currentMeta.color}">
        <div class="task-meta">
          ${categoryChip(current.category)}
          <span class="chip ${current.importance>=5?'danger':current.importance>=4?'warn':''}">Importância ${current.importance || 3}/5</span>
          ${current.reschedules?`<span class="chip danger">↻ ${current.reschedules} reagendamento(s)</span>`:''}
        </div>
        <h2 class="task-title">${escapeHTML(current.title)}</h2>
        <p class="task-reason">${current.type==='routine'?'Esta atividade faz parte da estrutura que protege seu dia.':escapeHTML(current.description || 'Esta é a atividade mais adequada para o momento atual.')}</p>
        <div class="next-action"><strong>Faça primeiro</strong>${escapeHTML(current.nextAction || 'Abra a tarefa e execute o menor passo possível.')}</div>
        <div class="chip-row"><span class="chip">🕒 ${current.time || 'Flexível'}</span><span class="chip">⏱ ${current.duration || 15} min</span>${current.deadline?`<span class="chip">Prazo ${formatDate(current.deadline)}</span>`:''}</div>
        <div class="action-grid">
          ${current.special==='trendwear-review'?`<button class="btn primary" data-action="open-trendwear-board">☰ Abrir pendências</button>`:`<button class="btn primary" data-action="start-item" data-id="${current.id}" data-type="${current.type}">▶ Começar</button>`}
          <button class="btn good" data-action="complete-item" data-id="${current.id}" data-type="${current.type}">✓ Concluir</button>
          <button class="btn" data-action="pause-item" data-id="${current.id}" data-type="${current.type}">Ⅱ Pausar</button>
          <button class="btn soft" data-action="help-item" data-id="${current.id}" data-type="${current.type}">Preciso de ajuda</button>
        </div>
      </div>` : `<div class="card"><div class="empty"><span class="emoji">🌿</span><strong>Nenhuma tarefa urgente agora.</strong><p>Escolha seu nível de energia para receber uma sugestão possível.</p></div></div>`;

    const rightColumn = `
      <div class="card devotional-card">
        <div class="eyebrow">Devocional de hoje</div>
        <div class="ref">${devo.ref}</div>
        <p class="quote">“${escapeHTML(devo.verse)}”</p>
        <button class="btn soft full" data-nav="devotional">Abrir devocional de 10 minutos</button>
      </div>
      <div class="card">
        <div class="section-title" style="margin-top:0"><h2>Como está sua energia?</h2></div>
        <div class="energy-row">
          ${[['baixa','Baixa'],['media','Média'],['alta','Alta']].map(([v,l])=>`<button class="energy-btn ${data.settings.activeEnergy===v?'active':''}" data-energy="${v}">${v==='baixa'?'🪫':v==='media'?'🔋':'⚡'} ${l}</button>`).join('')}
        </div>
        <button class="btn ghost full" data-action="energy-suggestion" style="margin-top:8px">Sugerir uma ação possível</button>
      </div>
      <div class="card">
        <div class="section-title" style="margin-top:0"><h2>Captura rápida</h2></div>
        <form class="capture" id="quick-capture"><input name="text" autocomplete="off" placeholder="Ex.: orçamento do João amanhã 10h"><button aria-label="Adicionar">＋</button></form>
        <p class="metric-sub">Digite como se estivesse mandando uma mensagem.</p>
      </div>`;

    const page = `
      <section class="page">
        <header class="page-header">
          <div><div class="eyebrow">${DAY_NAMES[now.getDay()]}, ${now.getDate()} de ${MONTH_NAMES[now.getMonth()]}</div><h1>Boa ${now.getHours()<12?'manhã':now.getHours()<18?'tarde':'noite'}, ${escapeHTML(data.profile.name)}.</h1><p>${dayMode==='normal'?`${done} atividade${done===1?'':'s'} concluída${done===1?'':'s'} hoje. Foque apenas no próximo passo.`:dayMode==='recovery'?'Você não precisa compensar os dias difíceis. Voltar já conta.':dayMode==='crisis'?'Hoje vamos preservar o essencial e resolver apenas o que realmente cabe.':'Vamos reduzir decisões e proteger sua energia hoje.'}</p></div>
          <div class="header-actions"><button class="mode-header-button ${dayModeMeta.className}" data-action="open-day-mode" aria-label="Alterar modo do dia">${dayModeMeta.icon}</button><button class="icon-btn" data-nav="settings" aria-label="Configurações">⚙</button></div>
        </header>
        <div class="dashboard-columns">
          <div>
            ${modeBannerHTML()}
            ${currentCard}
            ${renderTrendwearShiftCard()}
            <div class="dashboard-grid">
              <div class="metric-card">
                <h3>💧 Água</h3><div class="metric-number">${(water/1000).toFixed(water%1000?2:1)} L</div><div class="metric-sub">Meta: ${(data.profile.waterTarget/1000).toFixed(1)} L</div>
                <div class="progress blue"><span style="width:${waterPct}%"></span></div>
                <button class="quick-plus" data-action="add-water">+ 1 copo, ${data.profile.cupSize} ml</button>
              </div>
              <div class="metric-card">
                <h3>🍽️ Calorias</h3><div class="metric-number">${calories.toLocaleString('pt-BR')}</div><div class="metric-sub">Faltam ${Math.max(0,data.profile.calorieTarget-calories).toLocaleString('pt-BR')} kcal</div>
                <div class="progress"><span style="width:${calPct}%"></span></div>
                <button class="quick-plus" data-action="quick-meal">+ Registrar refeição</button>
              </div>
            </div>
            <div class="section-title"><h2>Próximas atividades</h2><button data-nav="agenda">Ver agenda</button></div>
            <div class="next-list">
              ${next.length ? next.map(item=>`<div class="task-row" data-open-item="${item.id}" data-type="${item.type}"><div class="time">${item.time}</div><div><h3>${escapeHTML(item.title)}</h3><p>${CATEGORY_META[item.category]?.label || 'Outros'} · ${item.duration||15} min</p></div><span class="status-dot" style="background:${CATEGORY_META[item.category]?.color || '#777'}"></span></div>`).join('') : `<div class="empty"><span class="emoji">✓</span>Não há outras atividades planejadas.</div>`}
            </div>
          </div>
          <aside>${rightColumn}</aside>
        </div>
      </section>`;
    return renderShell(page,'today');
  }

  function renderAgenda() {
    const mode = data.settings.agendaMode || 'dia';
    const selected = data.settings.agendaDate || todayKey();
    const selectedDate = parseLocalDate(selected);
    let body = '';
    if (mode === 'dia') {
      const items = dayItems(selected);
      body = `<div class="timeline">${items.map(i=>`<div class="timeline-item"><div class="timeline-time">${i.time}</div><div class="timeline-event ${i.type==='routine'?'fixed':'task'} ${i.background?'background':''} ${i.category==='alimentacao'?'meal':''} ${i.done?'done':''}" data-open-item="${i.id}" data-type="${i.type}"><h3>${escapeHTML(i.title)}</h3><p>${CATEGORY_META[i.category]?.label || 'Outros'}${i.background?' · contexto contínuo':''}${i.end?` · até ${i.end}`:''}</p></div></div>`).join('')}</div>`;
    } else if (mode === 'semana') {
      const start = getWeekStart(selectedDate);
      const days = Array.from({length:7},(_,i)=>addDays(start,i));
      body = `<div class="week-grid">${days.map(d=>{const key=localDate(d); const count=dayItems(key).filter(x=>!x.done&&!x.background).length; return `<button class="day-cell ${key===selected?'active':''}" data-agenda-date="${key}"><strong>${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][(d.getDay()+6)%7]}</strong><span>${pad(d.getDate())}/${pad(d.getMonth()+1)}</span><div class="count">${count}</div></button>`}).join('')}</div><div class="section-title"><h2>${DAY_NAMES[selectedDate.getDay()]}</h2></div>${dayItems(selected).slice(0,8).map(i=>`<div class="task-row" data-open-item="${i.id}" data-type="${i.type}"><div class="time">${i.time}</div><div><h3>${escapeHTML(i.title)}</h3><p>${CATEGORY_META[i.category]?.label||''}</p></div><span>${i.done?'✓':'›'}</span></div>`).join('')}`;
    } else {
      const year=selectedDate.getFullYear(), month=selectedDate.getMonth();
      const first=new Date(year,month,1), last=new Date(year,month+1,0);
      const cells=[]; for(let i=0;i<(first.getDay()+6)%7;i++) cells.push(null); for(let d=1;d<=last.getDate();d++) cells.push(new Date(year,month,d));
      body = `<div class="week-grid">${['S','T','Q','Q','S','S','D'].map(x=>`<div style="text-align:center;font-weight:850;color:var(--muted);font-size:.74rem">${x}</div>`).join('')}${cells.map(d=>d?`<button class="day-cell ${localDate(d)===selected?'active':''}" data-agenda-date="${localDate(d)}"><strong>${d.getDate()}</strong><div class="count">${tasksForDate(localDate(d)).length}</div></button>`:`<div></div>`).join('')}</div>`;
    }
    const page = `<section class="page"><header class="page-header"><div><div class="eyebrow">Planejamento interno</div><h1>Agenda</h1><p>${MONTH_NAMES[selectedDate.getMonth()]} de ${selectedDate.getFullYear()}</p></div><button class="icon-btn" data-nav="add">＋</button></header>
      <div class="tabs">${[['dia','Dia'],['semana','Semana'],['mes','Mês']].map(([v,l])=>`<button class="tab ${mode===v?'active':''}" data-agenda-mode="${v}">${l}</button>`).join('')}</div>
      <div class="card-flat" style="display:flex;align-items:center;gap:8px;margin-bottom:14px"><button class="small-icon-btn" data-shift-date="-1">‹</button><input id="agenda-date" type="date" value="${selected}" style="flex:1;min-height:42px;border:0;background:transparent;color:var(--ink);font-weight:850"><button class="small-icon-btn" data-shift-date="1">›</button></div>
      ${body}</section>`;
    return renderShell(page,'agenda');
  }

  function renderAdd() {
    const tomorrow = localDate(addDays(new Date(),1));
    const page = `<section class="page"><header class="page-header"><div><div class="eyebrow">Captura sem complicação</div><h1>Adicionar tarefa</h1><p>Preencha somente o que souber. Você poderá ajustar depois.</p></div></header>
      <div class="card">
        <form id="task-form" class="form-grid">
          <div class="field"><label>O que precisa ser feito?</label><input name="title" placeholder="Ex.: enviar orçamento do João" required autofocus></div>
          <div class="field"><label>Primeiro passo concreto</label><input name="nextAction" placeholder="Ex.: abrir a conversa e conferir as medidas"></div>
          <div class="form-grid two">
            <div class="field"><label>Área</label><select name="category">${Object.entries(CATEGORY_META).map(([v,m])=>`<option value="${v}">${m.icon} ${m.label}</option>`).join('')}</select></div>
            <div class="field"><label>Projeto</label><select name="projectId"><option value="">Sem projeto</option>${data.projects.map(p=>`<option value="${p.id}">${escapeHTML(p.name)}</option>`).join('')}</select></div>
          </div>
          <div class="form-grid two">
            <div class="field"><label>Data</label><input type="date" name="date" value="${tomorrow}" required></div>
            <div class="field"><label>Horário</label><input type="time" name="time" value="18:30"></div>
          </div>
          <div class="form-grid two">
            <div class="field"><label>Importância</label><select name="importance">${[1,2,3,4,5].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} · ${importanceLabel(n)}</option>`).join('')}</select></div>
            <div class="field"><label>Energia necessária</label><select name="energy"><option value="baixa">Baixa</option><option value="media" selected>Média</option><option value="alta">Alta</option></select></div>
          </div>
          <div class="form-grid two">
            <div class="field"><label>Duração estimada</label><select name="duration"><option value="5">5 minutos</option><option value="10">10 minutos</option><option value="15">15 minutos</option><option value="25" selected>25 minutos</option><option value="45">45 minutos</option><option value="60">1 hora</option><option value="90">1h30</option></select></div>
            <div class="field"><label>Prazo limite</label><input type="date" name="deadline" value="${tomorrow}"></div>
          </div>
          <div class="field"><label>Descrição ou contexto</label><textarea name="description" placeholder="Detalhes que ajudam você a retomar depois"></textarea></div>
          <div class="checkbox-line"><input type="checkbox" id="money-dep" name="moneyDependent"><label for="money-dep">Esta tarefa depende de dinheiro</label></div>
          <div class="field"><label>Valor necessário, se houver</label><input type="number" name="moneyRequired" min="0" step="0.01" value="0"></div>
          <button class="btn primary full" type="submit">Salvar tarefa</button>
        </form>
      </div>
      <div class="section-title"><h2>Outros registros rápidos</h2></div>
      <div class="more-grid">
        <button class="more-tile" data-action="quick-meal"><span class="tile-icon">🍽️</span><h3>Refeição</h3><p>Calorias e descrição.</p></button>
        <button class="more-tile" data-action="add-water"><span class="tile-icon">💧</span><h3>Água</h3><p>Adiciona ${data.profile.cupSize} ml.</p></button>
        <button class="more-tile" data-action="add-bill"><span class="tile-icon">🧾</span><h3>Conta</h3><p>Valor e vencimento.</p></button>
        <button class="more-tile" data-action="add-food"><span class="tile-icon">🥫</span><h3>Alimento</h3><p>Atualizar estoque.</p></button>
      </div></section>`;
    return renderShell(page,'add');
  }

  function projectProgress(project) {
    const total=project.milestones.length; const done=project.milestones.filter(m=>m.done).length; return {total,done,pct:total?Math.round(done/total*100):0};
  }

  function renderProjects() {
    const cards = data.projects.map(project=>{
      const progress=projectProgress(project);
      const visible=project.milestones.slice(0,8);
      return `<div class="card project-card" style="border-top:5px solid ${project.color}"><div class="project-head"><div><h2>${escapeHTML(project.name)}</h2><p>${escapeHTML(project.description)}</p></div><span class="chip">${progress.pct}%</span></div><div class="progress"><span style="width:${progress.pct}%;background:${project.color}"></span></div><div class="milestone-list">${visible.map(m=>`<div class="milestone"><button class="check-btn ${m.done?'done':''}" data-milestone="${m.id}" data-project="${project.id}">${m.done?'✓':''}</button><div><h4>${escapeHTML(m.title)}</h4><p>${m.free?'Pode avançar sem dinheiro':`Depende de capital${m.cost?` · ${formatMoney(m.cost)}`:''}`}</p></div><button class="small-icon-btn" data-action="milestone-task" data-project="${project.id}" data-milestone="${m.id}">＋</button></div>`).join('')}</div>${project.milestones.length>8?`<button class="btn ghost full" data-action="show-project" data-project="${project.id}" style="margin-top:12px">Ver todas as ${project.milestones.length} etapas</button>`:''}</div>`;
    }).join('');
    const page = `<section class="page"><header class="page-header"><div><div class="eyebrow">Trabalho e construção</div><h1>Projetos</h1><p>Veja o que pode avançar agora, inclusive sem dinheiro.</p></div><button class="icon-btn" data-action="new-project">＋</button></header>${cards}</section>`;
    return renderShell(page,'projects');
  }

  function renderMoreMenu() {
    const paused=data.tasks.filter(t=>t.status==='pausada').length;
    const shelved=data.tasks.filter(t=>t.status==='engavetada'||t.reschedules>=2).length;
    const tiles = [
      ['food','🍽️','Alimentação',`${dailyCalories()} de ${data.profile.calorieTarget} kcal`],
      ['inventory','🥫','Estoque',`${data.inventory.length} alimento(s)`],
      ['shopping','🛒','Compras',`${data.shopping.filter(x=>!x.bought).length} item(ns) pendentes`],
      ['finance','💰','Finanças',`${data.bills.filter(b=>!b.paid).length} conta(s) pendentes`],
      ['critical-problem','🚨','Problema crítico',openCriticalProblem()?.title||'Nenhum problema aberto'],
      ['workout','🏋️','Academia','Segunda, quarta e sexta'],
      ['weight','⚖️','Peso','Controle semanal'],
      ['devotional','🙏','Devocional','Versículo, reflexão e oração'],
      ['reviews','📖','Revisões','Fechamento diário e semanal'],
      ['task-status','⏸️','Tarefas especiais',`${paused} pausada(s), ${shelved} engavetada(s)`],
      ['settings','⚙️','Configurações','Tema, backup, PIN e notificações']
    ];
    const page = `<section class="page"><header class="page-header"><div><div class="eyebrow">Tudo em seu lugar</div><h1>Mais</h1><p>Abra apenas o módulo de que precisa.</p></div></header><div class="more-grid">${tiles.map(([v,i,t,p])=>`<button class="more-tile" data-nav="${v}"><span class="tile-icon">${i}</span><h3>${t}</h3><p>${p}</p></button>`).join('')}</div></section>`;
    return renderShell(page,'more');
  }

  function backHeader(eyebrow,title,subtitle='') {
    return `<header class="page-header"><div><button class="btn ghost compact" data-nav="more" style="padding-left:0">‹ Voltar</button><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</div></header>`;
  }

  function renderFood() {
    const calories=dailyCalories(); const remaining=Math.max(0,data.profile.calorieTarget-calories);
    const meals=data.meals.filter(m=>m.date===todayKey()).sort((a,b)=>a.time.localeCompare(b.time));
    const suggestions = getFoodSuggestions();
    const page=`<section class="page">${backHeader('Meta de ganho de peso','Alimentação',`${calories.toLocaleString('pt-BR')} de ${data.profile.calorieTarget.toLocaleString('pt-BR')} kcal`) }
      <div class="card"><div class="finance-balance">${remaining.toLocaleString('pt-BR')} kcal</div><p style="color:var(--muted);margin-top:0">estimadas para atingir sua meta hoje</p><div class="progress"><span style="width:${clamp(calories/data.profile.calorieTarget*100,0,100)}%"></span></div><button class="btn primary full" data-action="quick-meal">Registrar refeição</button></div>
      <div class="section-title"><h2>Sugestões com o que existe</h2><button data-nav="inventory">Editar estoque</button></div>
      ${suggestions.map(s=>`<div class="card-flat" style="margin-bottom:8px"><strong>${escapeHTML(s.title)}</strong><p style="margin:5px 0;color:var(--muted);font-size:.82rem">${escapeHTML(s.text)}</p><span class="chip ${s.warning?'warn':'good'}">${s.warning?'Atenção':'Possível agora'}</span></div>`).join('')}
      <div class="section-title"><h2>Refeições de hoje</h2></div>
      <div class="list meal-history-list">${meals.length?meals.map(m=>{const itemCount=Array.isArray(m.items)?m.items.length:Number(m.itemCount||0);const preview=Array.isArray(m.items)&&m.items.length?m.items.slice(0,3).map(i=>i.name).join(', '):'';return `<div class="list-item meal-history-card" data-open-meal="${m.id}" role="button" tabindex="0"><div class="meal-history-main"><div><h3>${m.time} · ${escapeHTML(m.name)}</h3><p>${m.calories} kcal${m.protein?` · P ${m.protein} g`:''}${m.carbs?` · C ${m.carbs} g`:''}${m.fat?` · G ${m.fat} g`:''}</p>${preview?`<small>${escapeHTML(preview)}${m.items.length>3?'…':''}</small>`:'<small>Abra para consultar, editar ou excluir alimentos.</small>'}</div><span class="meal-view-label">${itemCount?`${itemCount} alimento${itemCount===1?'':'s'}`:'Ver detalhes'} ›</span></div><div class="meal-card-actions"><button type="button" class="btn compact soft" data-action="edit-meal" data-id="${m.id}">Editar</button><button type="button" class="btn compact ghost danger-text" data-action="delete-meal-record" data-id="${m.id}">Excluir</button></div></div>`}).join(''):`<div class="empty"><span class="emoji">🍽️</span>Nenhuma refeição registrada hoje.</div>`}</div>
      <div class="notice" style="margin-top:16px">A meta de 3.000 kcal foi definida por você. O aplicativo trabalha com estimativas e não substitui orientação nutricional.</div></section>`;
    return renderShell(page,'more');
  }

  function getFoodSuggestions() {
    const names=data.inventory.filter(i=>i.quantity>0).map(i=>i.name.toLowerCase());
    const result=[];
    if (names.includes('bolo')) result.push({title:'Bolo disponível',text:'Você pode registrar uma fatia agora, mas bolo sozinho não sustenta a meta de proteína e refeições do dia.',warning:true});
    if (names.some(n=>n.includes('ovo')) && names.some(n=>n.includes('pão'))) result.push({title:'Pão com ovos',text:'Uma opção rápida para reforçar café da manhã ou lanche.',warning:false});
    if (names.some(n=>n.includes('banana')) && names.some(n=>n.includes('aveia'))) result.push({title:'Banana com aveia',text:'Lanche simples e fácil de transportar.',warning:false});
    if (names.some(n=>n.includes('leite')) && names.some(n=>n.includes('banana'))) result.push({title:'Vitamina de banana',text:'Pode ser reforçada com aveia quando disponível.',warning:false});
    if (!result.length) result.push({title:'Estoque insuficiente',text:'Cadastre o que realmente existe em casa para receber sugestões confiáveis.',warning:true});
    return result;
  }

  function renderInventory() {
    const page=`<section class="page">${backHeader('Use o que já existe','Estoque de alimentos',`${data.inventory.length} item(ns) cadastrado(s)`) }
      <button class="btn primary full" data-action="add-food" style="margin-bottom:14px">＋ Adicionar alimento</button>
      <div class="list">${data.inventory.length?data.inventory.map(i=>`<div class="list-item"><div><h3>${escapeHTML(i.name)}</h3><p>${i.quantity} ${escapeHTML(i.unit)} · ${i.calories||0} kcal por porção · ${escapeHTML(i.location||'Local não informado')}</p></div><div class="list-actions"><button class="small-icon-btn" data-edit-food="${i.id}">✎</button><button class="small-icon-btn" data-delete-food="${i.id}">×</button></div></div>`).join(''):`<div class="empty"><span class="emoji">🥫</span>Adicione o que existe em casa para receber receitas possíveis.</div>`}</div>
      <div class="section-title"><h2>Receitas possíveis</h2></div>${getFoodSuggestions().map(s=>`<div class="card-flat" style="margin-bottom:8px"><strong>${escapeHTML(s.title)}</strong><p style="margin:5px 0;color:var(--muted)">${escapeHTML(s.text)}</p></div>`).join('')}</section>`;
    return renderShell(page,'more');
  }

  function renderShopping() {
    const pending=data.shopping.filter(x=>!x.bought); const total=sum(pending,x=>x.estimated);
    const page=`<section class="page">${backHeader('Primeiro o essencial','Lista de compras',`${pending.length} item(ns) · estimativa ${formatMoney(total)}`) }
      <button class="btn primary full" data-action="add-shopping" style="margin-bottom:14px">＋ Adicionar item</button>
      <div class="tabs">${['essencial','importante','opcional'].map(p=>`<button class="tab active" style="pointer-events:none">${p[0].toUpperCase()+p.slice(1)}</button>`).join('')}</div>
      <div class="list">${data.shopping.map(i=>`<div class="list-item" style="opacity:${i.bought?.55:1}"><div style="display:flex;align-items:center;gap:10px"><button class="check-btn ${i.bought?'done':''}" data-toggle-shopping="${i.id}">${i.bought?'✓':''}</button><div><h3 style="${i.bought?'text-decoration:line-through':''}">${escapeHTML(i.name)}</h3><p>${escapeHTML(i.qty)} · ${i.priority}${i.estimated?` · ${formatMoney(i.estimated)}`:''}</p></div></div><button class="small-icon-btn" data-delete-shopping="${i.id}">×</button></div>`).join('')}</div>
      <div class="notice" style="margin-top:16px">Antes de comprar, confira o saldo da conta pessoal. O saldo da Trendwear nunca é usado como dinheiro pessoal.</div></section>`;
    return renderShell(page,'more');
  }

  function activeAccount() { return data.accounts.find(a=>a.id===data.settings.financeAccount) || data.accounts[0]; }
  function renderFinance() {
    const account=activeAccount(); const bills=data.bills.filter(b=>b.accountId===account.id).sort((a,b)=>a.dueDate.localeCompare(b.dueDate));
    const upcoming=bills.filter(b=>!b.paid);
    const page=`<section class="page">${backHeader('Saldos nunca misturados','Finanças','Registro manual e prático')}
      <div class="account-tabs">${data.accounts.map(a=>`<button class="account-tab ${a.id===account.id?'active':''}" data-account="${a.id}">${escapeHTML(a.name)}</button>`).join('')}</div>
      <div class="card" style="margin-top:12px"><div class="eyebrow">Saldo informado</div><div class="finance-balance">${formatMoney(account.balance)}</div><p style="color:var(--muted);margin:0">Atualizado ${new Date(account.updatedAt).toLocaleDateString('pt-BR')}</p><button class="btn soft full" data-action="update-balance" style="margin-top:12px">Atualizar saldo</button></div>
      <div class="kpi-row"><div class="kpi"><strong>${upcoming.length}</strong><span>Contas abertas</span></div><div class="kpi"><strong>${formatMoney(sum(upcoming,b=>b.amount))}</strong><span>Total pendente</span></div><div class="kpi"><strong>${upcoming.filter(b=>b.dueDate<todayKey()).length}</strong><span>Vencidas</span></div></div>
      <div class="section-title"><h2>Contas a pagar</h2><button data-action="add-bill">Adicionar</button></div>
      <div class="list">${bills.length?bills.map(b=>`<div class="list-item"><div style="display:flex;gap:10px;align-items:center"><button class="check-btn ${b.paid?'done':''}" data-toggle-bill="${b.id}">${b.paid?'✓':''}</button><div><h3>${escapeHTML(b.name)}</h3><p>${formatMoney(b.amount)} · vence ${formatDate(b.dueDate)}${!b.paid&&b.dueDate<todayKey()?' · VENCIDA':''}</p></div></div><button class="small-icon-btn" data-delete-bill="${b.id}">×</button></div>`).join(''):`<div class="empty"><span class="emoji">🧾</span>Nenhuma conta cadastrada nesta conta.</div>`}</div>
      <div class="notice" style="margin-top:16px">Pessoal, Trendwear CNPJ e Quadro Já permanecem separados. Aportes pessoais para a Quadro Já devem ser registrados conscientemente.</div></section>`;
    return renderShell(page,'more');
  }

  function renderWorkout() {
    const weekStart=getWeekStart(); const logs=data.workouts.filter(w=>parseLocalDate(w.date)>=weekStart);
    const days=[1,3,5];
    const page=`<section class="page">${backHeader('Meta: três vezes por semana','Academia',`${logs.length} treino(s) registrado(s) nesta semana`) }
      <div class="card"><div class="kpi-row"><div class="kpi"><strong>${logs.length}/3</strong><span>Treinos</span></div><div class="kpi"><strong>${sum(logs,w=>w.duration)}</strong><span>Minutos</span></div><div class="kpi"><strong>${data.profile.weight} kg</strong><span>Peso atual</span></div></div><button class="btn primary full" data-action="log-workout" style="margin-top:14px">Registrar treino</button></div>
      <div class="section-title"><h2>Dias planejados</h2></div>
      <div class="list">${days.map(day=>`<div class="list-item"><div><h3>${DAY_NAMES[day]}</h3><p>Aproximadamente 45 minutos${day===1||day===3?' · antes da aula de japonês':''}</p></div><span class="chip good">Planejado</span></div>`).join('')}</div>
      <div class="section-title"><h2>Histórico</h2></div><div class="list">${data.workouts.length?data.workouts.slice().reverse().map(w=>`<div class="list-item"><div><h3>${formatDate(w.date)} · ${w.duration} min</h3><p>${escapeHTML(w.notes||'Treino concluído')}</p></div><button class="small-icon-btn" data-delete-workout="${w.id}">×</button></div>`).join(''):`<div class="empty"><span class="emoji">🏋️</span>O primeiro treino ainda não foi registrado.</div>`}</div></section>`;
    return renderShell(page,'more');
  }

  function renderWeight() {
    const latest=data.weights.slice().sort((a,b)=>b.date.localeCompare(a.date))[0]; const current=latest?.weight||data.profile.weight;
    const page=`<section class="page">${backHeader('Acompanhamento sem julgamento','Peso',`Objetivo atual: ganhar peso e massa muscular`) }
      <div class="card"><div class="eyebrow">Peso mais recente</div><div class="finance-balance">${Number(current).toFixed(1)} kg</div><p style="color:var(--muted)">Registre uma vez por semana, em condições parecidas.</p><button class="btn primary full" data-action="log-weight">Registrar pesagem</button></div>
      <div class="section-title"><h2>Histórico</h2></div><div class="list">${data.weights.length?data.weights.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(w=>`<div class="list-item"><div><h3>${Number(w.weight).toFixed(1)} kg</h3><p>${formatDate(w.date)}${w.notes?` · ${escapeHTML(w.notes)}`:''}</p></div><button class="small-icon-btn" data-delete-weight="${w.id}">×</button></div>`).join(''):`<div class="empty"><span class="emoji">⚖️</span>Ainda não há pesagens semanais.</div>`}</div></section>`;
    return renderShell(page,'more');
  }

  function renderDevotional() {
    const devo=DEVOTIONALS[(Math.floor(parseLocalDate(todayKey()).getTime()/86400000)) % DEVOTIONALS.length];
    const todayGratitude=data.gratitude.find(g=>g.date===todayKey());
    const page=`<section class="page">${backHeader('Até dez minutos','Devocional da manhã',devo.ref)}
      <div class="card devotional-card"><p class="quote">“${escapeHTML(devo.verse)}”</p><div class="ref">${devo.ref}</div><div class="hr"></div><h3>Reflexão</h3><p style="line-height:1.6">${escapeHTML(devo.reflection)}</p><h3>Oração guiada</h3><p style="line-height:1.6">${escapeHTML(devo.prayer)}</p></div>
      <div class="card"><h2>Três motivos de gratidão</h2><form id="gratitude-form" class="form-grid"><div class="field"><input name="one" placeholder="1. Sou grato por..." value="${escapeHTML(todayGratitude?.items?.[0]||'')}"></div><div class="field"><input name="two" placeholder="2. Sou grato por..." value="${escapeHTML(todayGratitude?.items?.[1]||'')}"></div><div class="field"><input name="three" placeholder="3. Sou grato por..." value="${escapeHTML(todayGratitude?.items?.[2]||'')}"></div><div class="field"><label>Pedido de oração</label><textarea name="prayer" placeholder="Coloque diante de Deus o que está ocupando sua mente.">${escapeHTML(todayGratitude?.prayer||'')}</textarea></div><button class="btn primary full">Salvar e iniciar meu dia</button></form></div>
      <div class="notice">Os trechos são apresentados em linguagem simples para uso devocional. Para estudo aprofundado, consulte a tradução bíblica de sua preferência.</div></section>`;
    return renderShell(page,'more');
  }

  function renderReviews() {
    const todayReview=data.dailyReviews.find(r=>r.date===todayKey());
    const nextTasks=tasksForDate(localDate(addDays(new Date(),1))).filter(t=>t.status!=='concluida');
    const page=`<section class="page">${backHeader('Fechar o dia sem culpa','Revisões','Dois ou três minutos')}
      <div class="card"><h2>Revisão de hoje</h2><form id="daily-review" class="form-grid"><div class="field"><label>O que avançou hoje?</label><textarea name="wins" placeholder="Pequenas vitórias também contam.">${escapeHTML(todayReview?.wins||'')}</textarea></div><div class="field"><label>O que ficou ocupando sua cabeça?</label><textarea name="mind" placeholder="Tire da cabeça e coloque aqui.">${escapeHTML(todayReview?.mind||'')}</textarea></div><div class="field"><label>Energia do dia</label><select name="energy"><option value="baixa">Baixa</option><option value="media" ${todayReview?.energy!=='alta'?'selected':''}>Média</option><option value="alta" ${todayReview?.energy==='alta'?'selected':''}>Alta</option></select></div><div class="checkbox-line"><input type="checkbox" name="clothes" id="clothes" ${todayReview?.clothes?'checked':''}><label for="clothes">Roupa e itens de amanhã separados</label></div><button class="btn primary full">Salvar revisão</button></form></div>
      <div class="card"><h2>Amanhã</h2>${nextTasks.length?nextTasks.slice(0,3).map(t=>`<div class="task-row"><div class="time">${t.time}</div><div><h3>${escapeHTML(t.title)}</h3><p>${CATEGORY_META[t.category]?.label||''}</p></div><span>›</span></div>`).join(''):`<p style="color:var(--muted)">Nenhuma tarefa adicional cadastrada. A rotina fixa continuará aparecendo normalmente.</p>`}</div>
      <button class="btn soft full" data-action="weekly-review">Abrir revisão semanal</button></section>`;
    return renderShell(page,'more');
  }

  function renderTaskStatus() {
    const groups=[['pausada','Pausadas'],['reagendada','Reagendadas'],['engavetada','Engavetadas'],['bloqueada','Bloqueadas']];
    const page=`<section class="page">${backHeader('Nada desaparece','Tarefas especiais','Retome conscientemente')}${groups.map(([status,label])=>{const tasks=data.tasks.filter(t=>status==='engavetada'?(t.status==='engavetada'||t.reschedules>=2):t.status===status); return `<div class="section-title"><h2>${label}</h2><span class="chip">${tasks.length}</span></div><div class="list">${tasks.length?tasks.map(t=>`<div class="list-item" data-open-item="${t.id}" data-type="task"><div><h3>${escapeHTML(t.title)}</h3><p>${CATEGORY_META[t.category]?.label||''} · ${t.reschedules} reagendamento(s) · ${t.pauses} pausa(s)</p></div><span>›</span></div>`).join(''):`<div class="empty">Nenhuma tarefa nesta situação.</div>`}</div>`}).join('')}</section>`;
    return renderShell(page,'more');
  }

  function renderSettings() {
    const level=Math.floor(data.gamification.xp/100)+1; const xpIn=data.gamification.xp%100;
    const page=`<section class="page">${backHeader('Personalize sem complicar','Configurações','Dados locais e backup')}
      <div class="card"><h2>Seu progresso</h2><div class="kpi-row"><div class="kpi"><strong>${level}</strong><span>Nível</span></div><div class="kpi"><strong>${data.gamification.xp}</strong><span>XP total</span></div><div class="kpi"><strong>${data.gamification.stamps}</strong><span>Carimbos</span></div></div><div class="progress good"><span style="width:${xpIn}%"></span></div><p class="metric-sub">${xpIn}/100 para o próximo nível. Um dia ruim não apaga o progresso.</p></div>
      <div class="card"><h2>Aparência</h2><div class="tabs">${[['light','Claro'],['dark','Escuro'],['auto','Automático']].map(([v,l])=>`<button class="tab ${data.profile.theme===v?'active':''}" data-theme-choice="${v}">${l}</button>`).join('')}</div></div>
      <div class="card"><h2>Metas</h2><form id="goals-form" class="form-grid"><div class="form-grid two"><div class="field"><label>Calorias por dia</label><input name="calorieTarget" type="number" value="${data.profile.calorieTarget}"></div><div class="field"><label>Água em ml</label><input name="waterTarget" type="number" value="${data.profile.waterTarget}"></div></div><div class="form-grid two"><div class="field"><label>Tamanho do copo</label><input name="cupSize" type="number" value="${data.profile.cupSize}"></div><div class="field"><label>Peso atual</label><input name="weight" type="number" step="0.1" value="${data.profile.weight}"></div></div><button class="btn primary full">Salvar metas</button></form></div>
      <div class="card"><h2>Notificações</h2><p style="color:var(--muted)">No navegador, os lembretes funcionam melhor enquanto o app está aberto. O iPhone pode limitar notificações em segundo plano.</p><button class="btn soft full" data-action="enable-notifications">Autorizar notificações</button></div>
      <div class="card"><h2>Backup</h2><div class="action-grid"><button class="btn" data-action="export-data">Exportar arquivo</button><label class="btn" style="display:grid;place-items:center;cursor:pointer">Importar arquivo<input type="file" id="import-data" accept="application/json" hidden></label></div></div>
      <div class="card"><h2>Segurança</h2><button class="btn" data-action="change-pin">Alterar PIN</button><button class="btn ghost" data-action="lock-now" style="margin-left:6px">Bloquear agora</button></div>
      <div class="card danger-zone"><h2>Zona de cuidado</h2><p style="color:var(--muted)">Apagar dados remove tudo deste aparelho. Exporte um backup antes.</p><button class="btn warn" data-action="reset-app">Apagar todos os dados</button></div>
      <p class="metric-sub" style="text-align:center">ROTINA v1.6 · modo adaptativo e retomada</p></section>`;
    return renderShell(page,'more');
  }

  function render() {
    applyTheme();
    if (!data.profile.configured) return renderOnboarding();
    if (sessionStorage.getItem(SESSION_UNLOCK)!=='1') return renderLock();
    let html;
    switch(route) {
      case 'today': html=renderToday(); break;
      case 'agenda': html=renderAgenda(); break;
      case 'add': html=renderAdd(); break;
      case 'projects': html=renderProjects(); break;
      case 'food': html=renderFood(); break;
      case 'inventory': html=renderInventory(); break;
      case 'shopping': html=renderShopping(); break;
      case 'finance': html=renderFinance(); break;
      case 'workout': html=renderWorkout(); break;
      case 'weight': html=renderWeight(); break;
      case 'devotional': html=renderDevotional(); break;
      case 'reviews': html=renderReviews(); break;
      case 'task-status': html=renderTaskStatus(); break;
      case 'settings': html=renderSettings(); break;
      case 'more': default: html=renderMoreMenu(); break;
    }
    document.getElementById('app').innerHTML=html;
    lastRender=Date.now();
    renderModal();
    updateFocusUI();
  }

  function showToast(message, timeout=2600) {
    const root=document.getElementById('toast-root');
    root.innerHTML=`<div class="toast">${escapeHTML(message)}</div>`;
    setTimeout(()=>{ if(root) root.innerHTML=''; },timeout);
  }

  function closeModal() { if(modalState?.type==='meal'){mealBuilder=null;clearTimeout(foodSearchTimer);if(foodSearchAbort)foodSearchAbort.abort();} modalState=null; renderModal(); }
  function openModal(type,payload={}) {
    if(type==='meal'){
      const existing=payload.id?data.meals.find(m=>m.id===payload.id):null;
      resetMealBuilder(existing||null);
      if(existing&&Number.isInteger(Number(payload.editIndex))){beginMealItemEdit(Number(payload.editIndex));}
    }
    modalState={type,payload};renderModal();
  }

  function renderModal() {
    const root=document.getElementById('modal-root');
    if (!modalState) { root.innerHTML=''; return; }
    const {type,payload}=modalState;
    let content='';
    if (type==='meal') {
      if(!mealBuilder)resetMealBuilder();
      content=`<h2>${mealBuilder.editingMealId?'Editar refeição':'Registrar refeição'}</h2><p>${mealBuilder.editingMealId?'Altere o nome, horário, alimentos ou quantidades. O total será recalculado automaticamente.':'Pesquise o alimento, selecione o resultado e informe os gramas. Calorias e macronutrientes serão calculados automaticamente.'}</p>
      <div id="meal-form" class="form-grid meal-builder-form">
        <div class="form-grid two"><div class="field"><label>Nome da refeição</label><input id="meal-name" name="name" value="${escapeHTML(mealBuilder.name)}" required></div><div class="field"><label>Horário</label><input id="meal-time" name="time" type="time" value="${mealBuilder.time}"></div></div>
        <div class="field food-search-field"><label>Pesquisar alimento ou produto</label><input id="food-search-input" type="search" enterkeyhint="search" autocomplete="off" placeholder="Ex.: arroz branco, pão francês, leite…" value="${escapeHTML(mealBuilder.query)}"><small>Resultados comuns aparecem primeiro. Produtos de marcas são buscados online. Pressionar Enter seleciona o primeiro resultado, mas nunca salva a refeição sozinho.</small></div>
        <div id="food-search-results" class="food-search-results">${foodSearchResultsHTML()}</div>
        <div id="meal-selected-food">${selectedFoodHTML()}</div>
        ${mealItemsHTML()}
        <button type="button" class="btn soft full" data-action="toggle-manual-food">${mealBuilder.manual?'Fechar inclusão manual':'Não encontrou? Inserir manualmente'}</button>
        ${mealBuilder.manual?`<div class="manual-food-box"><h3>Alimento manual</h3><div class="form-grid two"><div class="field"><label>Nome</label><input id="manual-food-name" placeholder="Ex.: bolo caseiro"></div><div class="field"><label>Gramas</label><input id="manual-food-grams" type="number" min="1" value="100"></div></div><div class="form-grid two"><div class="field"><label>kcal por 100 g</label><input id="manual-food-kcal" type="number" min="0" value="0"></div><div class="field"><label>Proteína por 100 g</label><input id="manual-food-protein" type="number" min="0" step="0.1" value="0"></div></div><div class="form-grid two"><div class="field"><label>Carboidrato por 100 g</label><input id="manual-food-carbs" type="number" min="0" step="0.1" value="0"></div><div class="field"><label>Gordura por 100 g</label><input id="manual-food-fat" type="number" min="0" step="0.1" value="0"></div></div><button type="button" class="btn full" data-action="add-manual-food">Adicionar alimento manual</button></div>`:''}
        <div class="notice">Valores nutricionais são aproximados. Em produtos industrializados, confira o rótulo quando houver diferença.</div>
        <button type="button" class="btn primary full" data-action="save-meal" ${mealBuilder.items.length?'':'disabled'}>${mealBuilder.editingMealId?'Salvar alterações':'Salvar refeição'} com ${mealBuilder.items.length} alimento${mealBuilder.items.length===1?'':'s'}</button>
      </div>`;
    } else if (type==='meal-details') {
      const meal=data.meals.find(m=>m.id===payload.id);
      if(!meal){content=`<h2>Refeição não encontrada</h2><p>Este registro pode ter sido removido.</p>`;}
      else {
        const itemCount=Array.isArray(meal.items)?meal.items.length:Number(meal.itemCount||0);
        content=`<div class="eyebrow">${formatDate(meal.date)} · ${meal.time}</div><h2>${escapeHTML(meal.name)}</h2><p>${itemCount?`${itemCount} alimento${itemCount===1?'':'s'} registrado${itemCount===1?'':'s'} nesta refeição.`:'Resumo nutricional registrado.'}</p>
          <div class="meal-detail-total"><div><span>Calorias</span><strong>${round1(meal.calories)} kcal</strong></div><div><span>Proteína</span><strong>${round1(meal.protein)} g</strong></div><div><span>Carboidrato</span><strong>${round1(meal.carbs)} g</strong></div><div><span>Gordura</span><strong>${round1(meal.fat)} g</strong></div></div>
          <div class="section-title"><h2>Alimentos registrados</h2></div>
          ${mealDetailItemsHTML(meal)}
          <div class="modal-actions"><button type="button" class="btn primary full" data-action="edit-meal" data-id="${meal.id}">Editar refeição e quantidades</button><button type="button" class="btn ghost full danger-text" data-action="delete-meal-record" data-id="${meal.id}">Excluir refeição inteira</button><button type="button" class="btn full" data-close-modal>Fechar</button></div>`;
      }
    } else if (type==='notes') {
      const notes=sortedNotes();
      content=`<div class="eyebrow">Captura sem atrapalhar o dia</div><h2>Bloco de notas</h2><p>Anote algo rapidamente para não depender da memória. Depois você pode transformar a anotação em tarefa.</p>
        <form id="note-form" class="form-grid note-quick-form">
          <div class="field"><label>Nova anotação</label><textarea name="content" rows="4" maxlength="2000" placeholder="Ex.: lembrar de conferir a medida da camisa do cliente João" required autofocus></textarea></div>
          <button class="btn primary full" type="submit">Salvar anotação</button>
        </form>
        <div class="section-title"><h2>Suas anotações</h2><span class="chip">${notes.length}</span></div>
        <div class="notes-list">${notes.length?notes.map(note=>`<article class="note-card ${note.pinned?'pinned':''}">
          <button type="button" class="note-content-button" data-action="edit-note" data-id="${note.id}"><strong>${note.pinned?'📌 ':''}${escapeHTML(noteTitle(note.content))}</strong><p>${escapeHTML(note.content)}</p><small>${noteTimeText(note)}</small></button>
          <div class="note-actions"><button type="button" class="btn compact" data-action="toggle-note-pin" data-id="${note.id}">${note.pinned?'Desafixar':'Fixar'}</button><button type="button" class="btn compact soft" data-action="note-to-task" data-id="${note.id}">Virar tarefa</button><button type="button" class="btn compact ghost" data-action="delete-note" data-id="${note.id}">Excluir</button></div>
        </article>`).join(''):'<div class="empty"><span class="emoji">📝</span><strong>Nenhuma anotação ainda.</strong><p>Use este espaço para capturar algo antes que você esqueça.</p></div>'}</div>`;
    } else if (type==='note-edit') {
      const note=(data.notes||[]).find(n=>n.id===payload.id);
      if(!note){content='<h2>Anotação não encontrada</h2><p>Ela pode ter sido removida.</p>';} else content=`<div class="eyebrow">Editar anotação</div><h2>${escapeHTML(noteTitle(note.content))}</h2><p>As alterações serão mantidas neste aparelho.</p><form id="note-edit-form" class="form-grid"><input type="hidden" name="id" value="${note.id}"><div class="field"><label>Texto</label><textarea name="content" rows="8" maxlength="2000" required>${escapeHTML(note.content)}</textarea></div><label class="check-line"><input type="checkbox" name="pinned" ${note.pinned?'checked':''}> Manter fixada no topo</label><button class="btn primary full">Salvar alterações</button></form>`;
    } else if (type==='day-mode') {
      const selectedDate=payload.date||todayKey();
      const record=dayModeRecord(selectedDate);
      content=`<div class="eyebrow">A rotina se adapta ao contexto</div><h2>Como está este dia?</h2><p>Escolher um modo não apaga tarefas. Ele apenas reduz o que aparece e protege você de cobranças indevidas.</p>
        <form id="day-mode-form" class="form-grid"><div class="field"><label>Aplicar em</label><select name="date"><option value="${todayKey()}" ${selectedDate===todayKey()?'selected':''}>Hoje, ${formatDate(todayKey())}</option><option value="${localDate(addDays(new Date(),1))}" ${selectedDate===localDate(addDays(new Date(),1))?'selected':''}>Amanhã, ${formatDate(localDate(addDays(new Date(),1)))}</option></select></div>
        <div class="mode-choice-grid">${Object.entries(DAY_MODE_META).map(([value,meta])=>`<label class="mode-choice ${record.mode===value?'selected':''}"><input type="radio" name="mode" value="${value}" ${record.mode===value?'checked':''}><span>${meta.icon}</span><strong>${meta.label}</strong><small>${meta.message}</small></label>`).join('')}</div>
        <div class="field"><label>O que está pesando? <span style="font-weight:500">(opcional)</span></label><textarea name="reason" rows="3" placeholder="Ex.: ainda estou abalado com o bloqueio da inscrição estadual">${escapeHTML(record.reason||'')}</textarea></div>
        <div class="field"><label>Por quanto tempo imagina?</label><select name="expected"><option value="today" ${record.expected==='today'?'selected':''}>Só este dia</option><option value="few-days" ${record.expected==='few-days'?'selected':''}>Alguns dias</option><option value="unknown" ${record.expected==='unknown'?'selected':''}>Ainda não sei</option></select></div>
        <button class="btn primary full">Aplicar modo</button></form>`;
    } else if (type==='critical-problem') {
      const problem=(data.criticalProblems||[]).find(p=>p.id===payload.id)||openCriticalProblem();
      if(!problem){content='<h2>Nenhum problema crítico aberto</h2><p>Quando algo grande mudar o contexto da sua rotina, registre aqui.</p>';} else {
        const next=problemNextAction(problem);
        content=`<div class="eyebrow">${escapeHTML(problem.area)} · Central de problema</div><h2>${escapeHTML(problem.title)}</h2><p>${escapeHTML(problem.summary)}</p>
          <div class="problem-status-row"><span class="chip danger">${problem.status==='critico'?'Crítico':problem.status==='acompanhamento'?'Em acompanhamento':'Resolvido'}</span><span class="chip">${problem.nextActions.filter(a=>a.done).length}/${problem.nextActions.length} ações concluídas</span></div>
          ${next?`<div class="next-action critical-next"><strong>Único próximo passo</strong>${escapeHTML(next.title)}</div>`:'<div class="notice">Não há próxima ação aberta. Adicione uma ação pequena e concreta.</div>'}
          <div class="problem-actions-list">${problem.nextActions.length?problem.nextActions.map(action=>`<div class="problem-action ${action.done?'done':''}"><button class="check-btn ${action.done?'done':''}" data-action="toggle-problem-action" data-id="${problem.id}" data-index="${problem.nextActions.indexOf(action)}">${action.done?'✓':''}</button><div><strong>${escapeHTML(action.title)}</strong><small>${action.done?'Concluída':'Pendente'}</small></div><button class="small-icon-btn" data-action="delete-problem-action" data-id="${problem.id}" data-index="${problem.nextActions.indexOf(action)}" aria-label="Excluir">×</button></div>`).join(''):'<div class="empty">Nenhuma ação cadastrada.</div>'}</div>
          <form id="problem-action-form" class="capture problem-capture"><input type="hidden" name="id" value="${problem.id}"><input name="title" placeholder="Adicionar um próximo passo pequeno" required><button aria-label="Adicionar">＋</button></form>
          <div class="section-title"><h2>Histórico e anotações</h2></div>
          <form id="problem-history-form" class="form-grid"><input type="hidden" name="id" value="${problem.id}"><div class="field"><textarea name="text" rows="3" placeholder="Ex.: contador informou que..." required></textarea></div><button class="btn soft full">Registrar atualização</button></form>
          <div class="problem-history">${problem.history.length?problem.history.slice().sort((a,b)=>b.createdAt-a.createdAt).map(entry=>`<div><small>${new Date(entry.createdAt).toLocaleString('pt-BR')}</small><p>${escapeHTML(entry.text)}</p></div>`).join(''):'<div class="empty">Nenhuma atualização registrada ainda.</div>'}</div>
          <div class="modal-actions"><button class="btn ${problem.status==='resolvido'?'soft':'good'}" data-action="toggle-problem-status" data-id="${problem.id}">${problem.status==='resolvido'?'Reabrir problema':'Marcar como resolvido'}</button><button class="btn" data-close-modal>Fechar</button></div>`;
      }
    } else if (type==='food') {
      const item=payload.id?data.inventory.find(i=>i.id===payload.id):null;
      content=`<h2>${item?'Editar':'Adicionar'} alimento</h2><p>Cadastre somente o que realmente está disponível.</p><form id="food-form" class="form-grid"><input type="hidden" name="id" value="${item?.id||''}"><div class="field"><label>Nome</label><input name="name" value="${escapeHTML(item?.name||'')}" required></div><div class="form-grid two"><div class="field"><label>Quantidade</label><input type="number" step="0.1" name="quantity" value="${item?.quantity||1}"></div><div class="field"><label>Unidade</label><input name="unit" value="${escapeHTML(item?.unit||'unidades')}"></div></div><div class="form-grid two"><div class="field"><label>Calorias por porção</label><input type="number" name="calories" value="${item?.calories||0}"></div><div class="field"><label>Proteína por porção</label><input type="number" name="protein" value="${item?.protein||0}"></div></div><div class="field"><label>Onde está?</label><input name="location" value="${escapeHTML(item?.location||'Casa')}"></div><button class="btn primary full">Salvar alimento</button></form>`;
    } else if (type==='shopping') {
      content=`<h2>Adicionar à lista</h2><p>Classifique para saber o que comprar primeiro.</p><form id="shopping-form" class="form-grid"><div class="field"><label>Item</label><input name="name" required></div><div class="form-grid two"><div class="field"><label>Quantidade</label><input name="qty" value="1 unidade"></div><div class="field"><label>Prioridade</label><select name="priority"><option value="essencial">Essencial</option><option value="importante">Importante</option><option value="opcional">Opcional</option></select></div></div><div class="field"><label>Preço estimado</label><input name="estimated" type="number" step="0.01" value="0"></div><button class="btn primary full">Adicionar</button></form>`;
    } else if (type==='bill') {
      content=`<h2>Nova conta a pagar</h2><p>Escolha corretamente a origem. Os saldos não serão misturados.</p><form id="bill-form" class="form-grid"><div class="field"><label>Conta</label><input name="name" placeholder="Ex.: internet" required></div><div class="form-grid two"><div class="field"><label>Valor</label><input name="amount" type="number" min="0" step="0.01" required></div><div class="field"><label>Vencimento</label><input name="dueDate" type="date" value="${todayKey()}" required></div></div><div class="field"><label>Origem</label><select name="accountId">${data.accounts.map(a=>`<option value="${a.id}" ${a.id===data.settings.financeAccount?'selected':''}>${escapeHTML(a.name)}</option>`).join('')}</select></div><button class="btn primary full">Salvar conta</button></form>`;
    } else if (type==='balance') {
      const account=activeAccount();
      content=`<h2>Atualizar saldo</h2><p>${escapeHTML(account.name)}. Este valor não será combinado com as outras contas.</p><form id="balance-form" class="form-grid"><div class="field"><label>Saldo disponível agora</label><input name="balance" type="number" step="0.01" value="${account.balance}" required></div><button class="btn primary full">Salvar saldo</button></form>`;
    } else if (type==='weight') {
      content=`<h2>Registrar pesagem</h2><p>Pequenas oscilações são normais. Observe a tendência semanal.</p><form id="weight-form" class="form-grid"><div class="form-grid two"><div class="field"><label>Data</label><input name="date" type="date" value="${todayKey()}"></div><div class="field"><label>Peso</label><input name="weight" type="number" step="0.1" value="${data.profile.weight}"></div></div><div class="field"><label>Observação</label><input name="notes" placeholder="Ex.: antes do café"></div><button class="btn primary full">Salvar pesagem</button></form>`;
    } else if (type==='workout') {
      content=`<h2>Registrar treino</h2><p>O objetivo agora é manter frequência, não criar um sistema complexo de musculação.</p><form id="workout-form" class="form-grid"><div class="form-grid two"><div class="field"><label>Data</label><input name="date" type="date" value="${todayKey()}"></div><div class="field"><label>Duração</label><input name="duration" type="number" value="45"></div></div><div class="field"><label>Observação</label><input name="notes" placeholder="Ex.: treino completo, energia média"></div><button class="btn primary full">Salvar treino</button></form>`;
    } else if (type==='task') {
      const t=data.tasks.find(x=>x.id===payload.id); if (!t) return closeModal();
      content=`<div class="task-meta">${categoryChip(t.category)}<span class="chip">${statusLabel(t.status)}</span></div><h2 style="margin-top:12px">${escapeHTML(t.title)}</h2><p>${escapeHTML(t.description||'Sem descrição adicional.')}</p><div class="next-action"><strong>Próximo passo</strong>${escapeHTML(t.nextAction||'Defina a menor ação possível.')}</div><div class="chip-row"><span class="chip">${t.date?formatDate(t.date):'Sem data'} · ${t.time||'flexível'}</span><span class="chip">Importância ${t.importance}/5</span><span class="chip">${t.duration} min</span>${t.moneyRequired?`<span class="chip warn">Depende de ${formatMoney(t.moneyRequired)}</span>`:''}</div><div class="modal-actions"><button class="btn good" data-action="complete-item" data-id="${t.id}" data-type="task">✓ Concluir</button><button class="btn primary" data-action="start-item" data-id="${t.id}" data-type="task">▶ Iniciar foco</button><button class="btn" data-action="reschedule-item" data-id="${t.id}">↻ Reagendar</button><button class="btn" data-action="pause-item" data-id="${t.id}" data-type="task">Ⅱ Pausar</button><button class="btn soft" data-action="help-item" data-id="${t.id}" data-type="task">Preciso de ajuda</button><button class="btn ghost" data-action="edit-task" data-id="${t.id}">Editar</button><button class="btn warn" data-action="delete-task" data-id="${t.id}">Excluir</button></div>`;
    } else if (type==='routine') {
      const r=dayItems(payload.date||todayKey()).find(x=>x.id===payload.id); if(!r)return closeModal();
      if (r.background) {
        content=`${categoryChip(r.category)}<h2 style="margin-top:12px">${escapeHTML(r.title)}</h2><p>Este é um bloco de contexto do dia, não uma tarefa de várias horas para cronometrar ou concluir.</p><div class="next-action"><strong>Como usar</strong>${escapeHTML(r.nextAction)}</div><div class="chip-row"><span class="chip">${r.time}–${r.end}</span><span class="chip primary">Expediente contínuo</span></div><div class="modal-actions"><button class="btn primary" data-action="open-trendwear-board">Abrir pendências da Trendwear</button></div>`;
      } else {
        content=`${categoryChip(r.category)}<h2 style="margin-top:12px">${escapeHTML(r.title)}</h2><p>Atividade recorrente da sua rotina-base.</p><div class="next-action"><strong>Faça primeiro</strong>${escapeHTML(r.nextAction)}</div><div class="chip-row"><span class="chip">${r.time}–${r.end}</span><span class="chip">${r.duration} min</span></div><div class="modal-actions"><button class="btn good" data-action="complete-item" data-id="${r.id}" data-type="routine">✓ Marcar concluída</button>${r.special==='trendwear-review'?`<button class="btn primary" data-action="open-trendwear-board">☰ Abrir pendências</button>`:`<button class="btn primary" data-action="start-item" data-id="${r.id}" data-type="routine">▶ Iniciar</button>`}</div>`;
      }
    } else if (type==='reschedule') {
      const t=data.tasks.find(x=>x.id===payload.id); if(!t)return closeModal();
      const second=t.reschedules>=1;
      content=`<h2>${second?'Esta tarefa já foi adiada':'Reagendar tarefa'}</h2><p>${second?'Para não engavetá-la silenciosamente, escolha conscientemente como continuar.':'Escolha uma nova data e registre o motivo.'}</p>${second?`<div class="notice" style="margin-bottom:12px">${escapeHTML(t.title)} já foi reagendada ${t.reschedules} vez(es).</div><div class="modal-actions"><button class="btn primary" data-action="five-minute" data-id="${t.id}">Começar por 5 minutos</button><button class="btn" data-action="break-task" data-id="${t.id}">Dividir em partes menores</button><button class="btn soft" data-action="help-item" data-id="${t.id}" data-type="task">Pedir ajuda ao ChatGPT</button><button class="btn warn" data-action="force-reschedule" data-id="${t.id}">Reagendar vendo o impacto</button><button class="btn ghost" data-action="block-task" data-id="${t.id}">Marcar como bloqueada</button></div>`:`<form id="reschedule-form" class="form-grid"><input type="hidden" name="id" value="${t.id}"><div class="form-grid two"><div class="field"><label>Nova data</label><input name="date" type="date" value="${localDate(addDays(parseLocalDate(t.date),1))}" required></div><div class="field"><label>Novo horário</label><input name="time" type="time" value="${t.time||'18:30'}"></div></div><div class="field"><label>Por que precisa mudar?</label><input name="reason" required placeholder="Ex.: surgiu um prazo de cliente"></div><button class="btn primary full">Confirmar reagendamento</button></form>`}`;
    } else if (type==='forced-reschedule') {
      const t=data.tasks.find(x=>x.id===payload.id); if(!t)return closeModal();
      content=`<h2>Reagendamento consciente</h2><p>A tarefa será marcada como possível engavetamento e continuará visível na área especial.</p><form id="forced-reschedule-form" class="form-grid"><input type="hidden" name="id" value="${t.id}"><div class="form-grid two"><div class="field"><label>Nova data</label><input name="date" type="date" value="${localDate(addDays(parseLocalDate(t.date),1))}"></div><div class="field"><label>Horário</label><input name="time" type="time" value="${t.time||'18:30'}"></div></div><div class="field"><label>Motivo obrigatório</label><textarea name="reason" required></textarea></div><button class="btn warn full">Aceitar impacto e reagendar</button></form>`;
    } else if (type==='help') {
      const item=payload.type==='task'?data.tasks.find(x=>x.id===payload.id):dayItems(todayKey()).find(x=>x.id===payload.id);
      content=`<h2>O que está acontecendo agora?</h2><p>Escolha o motivo mais próximo. O aplicativo montará um pedido de ajuda completo.</p><form id="help-form" class="form-grid"><input type="hidden" name="id" value="${payload.id}"><input type="hidden" name="type" value="${payload.type}"><div class="field"><label>Estou travado porque...</label><select name="reason"><option>Não sei por onde começar</option><option>A tarefa parece grande demais</option><option>Estou cansado</option><option>Estou ansioso</option><option>Estou distraído</option><option>Não tenho as informações necessárias</option><option>Não tenho dinheiro para continuar</option><option>Não quero fazer esta tarefa</option></select></div><div class="field"><label>Tempo disponível agora</label><select name="available"><option value="5">5 minutos</option><option value="15">15 minutos</option><option value="30" selected>30 minutos</option><option value="60">1 hora</option></select></div><button class="btn primary full">Copiar contexto e abrir ChatGPT</button></form><button class="btn soft full" data-action="five-minute" data-id="${item?.id}" style="margin-top:8px">Só começar por 5 minutos</button>`;
    } else if (type==='focus') {
      const session=data.focusSession;
      if(!session) return closeModal();
      const item=focusItem(session); if(!item)return closeModal();
      const seconds=focusSecondsLeft(session);
      const method=session.method;
      content=`<div class="eyebrow">Modo de foco persistente</div><h2>${escapeHTML(item.title)}</h2><p>${escapeHTML(item.nextAction||'Execute o primeiro passo concreto.')}</p><div id="focus-clock" style="font-size:3.2rem;font-weight:950;text-align:center;letter-spacing:-.06em;margin:22px 0">${focusClockText(seconds)}</div><div class="chip-row" style="justify-content:center"><span class="chip">Método: ${method==='five'?'5 minutos':method==='pomodoro'?'Pomodoro':method==='countdown'?'Contagem regressiva':'Cronômetro livre'}</span><span class="chip ${session.running?'good':'warn'}" data-focus-state>${seconds<=0?'Encerrado':session.running?'Rodando mesmo com a janela fechada':'Pausado'}</span></div><div class="modal-actions"><button class="btn primary" data-focus-toggle>${session.running?'Ⅱ Pausar':'▶ Continuar'}</button><button class="btn good" data-action="complete-item" data-id="${item.id}" data-type="${session.type}">✓ Concluir</button><button class="btn" data-close-modal data-focus-close>${session.running?'Fechar e continuar':'Fechar'}</button><button class="btn ghost" data-action="cancel-focus">Encerrar cronômetro</button></div>`;
    } else if (type==='trendwear-board') {
      const tasks=trendwearTasksFor(todayKey());
      content=`<div class="eyebrow">Expediente Trendwear</div><h2>Pendências pequenas do dia</h2><p>Cadastre tudo que aparecer. Depois execute uma por vez. O expediente inteiro não precisa ser marcado como uma tarefa.</p><form id="trendwear-task-form" class="form-grid"><div class="field"><label>Nova pendência</label><input name="title" placeholder="Ex.: revisar orçamento do cliente João" required autofocus></div><div class="form-grid two"><div class="field"><label>Duração</label><select name="duration"><option value="5">5 min</option><option value="10" selected>10 min</option><option value="15">15 min</option><option value="25">25 min</option><option value="45">45 min</option></select></div><div class="field"><label>Importância</label><select name="importance"><option value="3">3 · Normal</option><option value="4" selected>4 · Alta</option><option value="5">5 · Crítica</option></select></div></div><div class="field"><label>Primeiro passo</label><input name="nextAction" placeholder="Ex.: abrir a conversa e conferir o pedido"></div><button class="btn primary full">Adicionar pendência</button></form><div class="section-title"><h2>Pendências de hoje</h2><span class="chip">${tasks.length}</span></div><div class="list">${tasks.length?tasks.map(t=>`<div class="list-item"><div data-open-item="${t.id}" data-type="task" style="flex:1;cursor:pointer"><h3>${escapeHTML(t.title)}</h3><p>${t.duration} min · ${statusLabel(t.status)} · importância ${t.importance}/5</p></div><div class="list-actions"><button class="small-icon-btn" data-action="start-item" data-id="${t.id}" data-type="task" aria-label="Iniciar">▶</button><button class="small-icon-btn" data-action="complete-item" data-id="${t.id}" data-type="task" aria-label="Concluir">✓</button></div></div>`).join(''):`<div class="empty">Nenhuma pendência cadastrada. Liste as coisas que apareceram hoje, mesmo que sejam pequenas.</div>`}</div>`;
    } else if (type==='energy') {
      const suggestion=getEnergySuggestion(data.settings.activeEnergy);
      content=`<h2>Uma ação compatível com sua energia</h2><p>Você marcou energia ${data.settings.activeEnergy}.</p>${suggestion?`<div class="next-action"><strong>Sugestão</strong>${escapeHTML(suggestion.title)}</div><p>${escapeHTML(suggestion.nextAction||'Comece pelo menor passo.')}</p><div class="modal-actions"><button class="btn primary" data-action="start-item" data-id="${suggestion.id}" data-type="task">Começar</button><button class="btn" data-open-item="${suggestion.id}" data-type="task">Ver detalhes</button></div>`:`<div class="empty">Não encontrei uma tarefa compatível. Considere beber água, comer algo ou fazer cinco minutos de organização.</div>`}`;
    } else if (type==='project') {
      const p=data.projects.find(x=>x.id===payload.id); if(!p)return closeModal();
      const progress=projectProgress(p);
      content=`<h2>${escapeHTML(p.name)}</h2><p>${escapeHTML(p.description)}</p><div class="progress"><span style="width:${progress.pct}%;background:${p.color}"></span></div><div class="milestone-list">${p.milestones.map(m=>`<div class="milestone"><button class="check-btn ${m.done?'done':''}" data-milestone="${m.id}" data-project="${p.id}">${m.done?'✓':''}</button><div><h4>${escapeHTML(m.title)}</h4><p>${m.free?'Pode avançar sem dinheiro':'Depende de capital'}</p></div><button class="small-icon-btn" data-action="milestone-task" data-project="${p.id}" data-milestone="${m.id}">＋</button></div>`).join('')}</div>`;
    } else if (type==='pin-change') {
      content=`<h2>Alterar PIN</h2><p>Crie um novo PIN de quatro ou seis números.</p><form id="pin-change-form" class="form-grid"><div class="field"><label>Novo PIN</label><input type="password" inputmode="numeric" maxlength="6" name="pin" required></div><div class="field"><label>Confirmar</label><input type="password" inputmode="numeric" maxlength="6" name="confirm" required></div><button class="btn primary full">Alterar PIN</button></form>`;
    } else if (type==='weekly') {
      const start=getWeekStart(); const end=addDays(start,6); const tasks=data.tasks.filter(t=>t.completedAt&&new Date(t.completedAt)>=start&&new Date(t.completedAt)<addDays(end,1));
      const waterDays=Array.from({length:7},(_,i)=>dailyWater(localDate(addDays(start,i)))>=data.profile.waterTarget).filter(Boolean).length;
      content=`<h2>Revisão da semana</h2><p>${formatDate(start)} a ${formatDate(end)}</p><div class="kpi-row"><div class="kpi"><strong>${tasks.length}</strong><span>Tarefas</span></div><div class="kpi"><strong>${waterDays}/7</strong><span>Meta de água</span></div><div class="kpi"><strong>${data.tasks.filter(t=>t.reschedules>=2).length}</strong><span>Engavetadas</span></div></div><form id="weekly-review-form" class="form-grid" style="margin-top:14px"><div class="field"><label>O que funcionou?</label><textarea name="worked"></textarea></div><div class="field"><label>O que deve mudar?</label><textarea name="change"></textarea></div><button class="btn primary full">Salvar revisão semanal</button></form>`;
    }
    root.innerHTML=`<div class="modal-backdrop" data-close-backdrop><div class="modal" role="dialog" aria-modal="true"><button class="small-icon-btn" data-close-modal style="float:right">×</button>${content}</div></div>`;
  }

  function suggestFocusMethod(item) {
    if ((item.duration||15)<=10) return 'countdown';
    if (item.reschedules>=1 || item.pauses>=2) return 'five';
    if ((item.duration||15)>=25) return 'pomodoro';
    return 'countdown';
  }

  function getEnergySuggestion(energy) {
    const rank={baixa:1,media:2,alta:3};
    const allowedIds=new Set(modeFilteredItems(todayKey()).filter(item=>item.type==='task').map(item=>item.id));
    const candidates=data.tasks.filter(t=>allowedIds.has(t.id) && !['concluida','cancelada','bloqueada'].includes(t.status) && rank[t.energy||'media']<=rank[energy]);
    return candidates.sort((a,b)=>(b.importance+b.urgency)-(a.importance+a.urgency) || minutesOf(a.time)-minutesOf(b.time))[0] || null;
  }

  function completeItem(id,type) {
    let importance=3, title='Atividade';
    if (type==='routine') {
      const item=dayItems(todayKey()).find(x=>x.id===id); if(!item)return;
      setRoutineDone(id,todayKey(),true); importance=item.importance||4; title=item.title;
      if (item.category==='agua') addWater(false);
    } else {
      const t=data.tasks.find(x=>x.id===id); if(!t)return;
      t.status='concluida'; t.completedAt=Date.now(); importance=t.importance||3; title=t.title;
      saveData();
    }
    if (data.focusSession && data.focusSession.id===id && data.focusSession.type===type) data.focusSession=null;
    let xp=10+importance*5+(type==='task'?(data.tasks.find(x=>x.id===id)?.reschedules||0)*10:0);
    const modeRecord=dayModeRecord();
    const recoveryReturn=modeRecord.mode==='recovery'&&!modeRecord.returnRewarded;
    if(recoveryReturn){xp+=25;modeRecord.returnRewarded=true;data.dayModes[todayKey()]=modeRecord;}
    data.gamification.xp+=xp; data.gamification.stamps+=1;
    const date=todayKey(); data.gamification.daily[date]=(data.gamification.daily[date]||0)+1;
    saveData(); closeModal(); dopamine(title,xp,recoveryReturn?'Você voltou':'Concluído'); render();
  }

  function dopamine(title,xp,label='Concluído') {
    if (data.profile.sound) playCompletionSound();
    if (data.profile.vibration && navigator.vibrate) navigator.vibrate([60,40,90]);
    const done=completedToday();
    const overlay=document.createElement('div'); overlay.className='stamp-overlay'; overlay.innerHTML=`<div style="text-align:center"><div class="stamp">${escapeHTML(label)}</div><div class="card-flat" style="margin-top:14px;min-width:260px"><strong>+${xp} XP · ${done} no dia</strong><div class="progress good"><span style="width:${clamp(done/10*100,8,100)}%"></span></div><span style="color:var(--muted);font-size:.8rem">${escapeHTML(title)}</span></div></div>`;
    document.body.appendChild(overlay); setTimeout(()=>overlay.remove(),1200);
  }

  function playCompletionSound() {
    try {
      const ctx=new (window.AudioContext||window.webkitAudioContext)();
      [523.25,659.25,783.99].forEach((freq,i)=>{const o=ctx.createOscillator();const g=ctx.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.0001,ctx.currentTime+i*.08);g.gain.exponentialRampToValueAtTime(.16,ctx.currentTime+i*.08+.02);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+i*.08+.22);o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+i*.08);o.stop(ctx.currentTime+i*.08+.24);});
    } catch {}
  }

  function addWater(withToast=true) {
    data.water.push({id:uid('water'),date:todayKey(),time:`${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`,amount:data.profile.cupSize}); saveData();
    if(withToast) showToast(`+ ${data.profile.cupSize} ml. Você já bebeu ${(dailyWater()/1000).toFixed(2)} L hoje.`);
    render();
  }

  function parseQuickTask(text) {
    const lower=text.toLowerCase(); let date=todayKey(), time='18:30', category='outros', importance=3, urgency=2;
    if (lower.includes('amanhã')) date=localDate(addDays(new Date(),1));
    if (lower.includes('hoje')) date=todayKey();
    const timeMatch=lower.match(/(?:às|as| )\s*(\d{1,2})(?::|h)(\d{2})?/); if(timeMatch) time=`${pad(Number(timeMatch[1]))}:${pad(Number(timeMatch[2]||0))}`;
    const maps=[['trendwear',['cliente','orçamento','pedido','entrega','trendwear','facebook','campanha','corte','personalização']],['quadroja',['quadro','yampi','gateway','ecommerce','caneca','prensa']],['academia',['academia','treino']],['igreja',['igreja','ensaio','culto']],['japones',['japonês','japones','aula']],['alimentacao',['comer','refeição','lanche','almoço','jantar']],['financas',['conta','pagar','vencimento','dinheiro']],['organizacao',['limpar','organizar','separar roupa']]];
    for(const [cat,words] of maps) if(words.some(w=>lower.includes(w))) {category=cat;break;}
    if (lower.includes('urgente')||lower.includes('cliente')||lower.includes('hoje')) {importance=5;urgency=5;}
    const clean=text.replace(/\b(hoje|amanhã|urgente)\b/gi,'').replace(/(?:às|as)\s*\d{1,2}(?::|h)\d{0,2}/gi,'').replace(/\s+/g,' ').trim();
    return {title:clean||text,description:'Capturada rapidamente.',category,date,time,deadline:date,importance,urgency,energy:'media',duration:15,nextAction:'Abrir o contexto e executar o primeiro passo concreto.'};
  }

  function createTask(obj) {
    const t={id:uid('task'),title:obj.title,description:obj.description||'',category:obj.category||'outros',projectId:obj.projectId||null,date:obj.date||todayKey(),time:obj.time||'18:30',deadline:obj.deadline||obj.date||todayKey(),importance:Number(obj.importance||3),urgency:Number(obj.urgency||2),energy:obj.energy||'media',duration:Number(obj.duration||15),status:'planejada',reschedules:0,pauses:0,nextAction:obj.nextAction||'Definir o primeiro passo.',createdAt:Date.now(),moneyRequired:Number(obj.moneyRequired||0),moneyDependent:Boolean(obj.moneyDependent),completedAt:null};
    data.tasks.push(t); saveData(); return t;
  }

  function startFocus(id,type,method=null) {
    const item=type==='task'?data.tasks.find(x=>x.id===id):dayItems(todayKey()).find(x=>x.id===id); if(!item)return;
    if(item.background) { openModal('trendwear-board'); return; }
    if(item.special==='trendwear-review') { openModal('trendwear-board'); return; }
    const chosenMethod=method||suggestFocusMethod(item);
    const duration=chosenMethod==='five'?5:(item.duration||25);
    const existing=data.focusSession;
    if(existing && (existing.id!==id || existing.type!==type) && focusSecondsLeft(existing)>0) {
      const oldItem=focusItem(existing);
      if(!confirm(`Já existe um foco em ${oldItem?.title||'outra tarefa'}. Encerrar esse cronômetro e iniciar o novo?`)) return;
    }
    if(!existing || existing.id!==id || existing.type!==type || focusSecondsLeft(existing)<=0) {
      data.focusSession={id,type,date:todayKey(),method:chosenMethod,durationSeconds:duration*60,remainingSeconds:duration*60,running:false,startedAt:null,finishedNotified:false,itemSnapshot:{...item,type}};
    }
    if(type==='task') item.status='em-andamento';
    saveData();
    render();
    openModal('focus');
  }

  function pauseItem(id,type) {
    if(type==='routine') { showToast('A rotina fixa não desaparece. Você pode concluí-la depois.'); closeModal(); return; }
    const t=data.tasks.find(x=>x.id===id); if(!t)return;
    if(data.focusSession?.id===id && data.focusSession?.type===type) data.focusSession=null;
    const protectedMode=['crisis','recovery'].includes(activeDayMode());
    if(protectedMode){t.status='pausada';t.protectedPauses=(t.protectedPauses||0)+1;saveData();closeModal();render();showToast('Tarefa pausada sem penalização por causa do modo do dia.');return;}
    t.pauses=(t.pauses||0)+1; t.status=t.pauses>=3?'engavetada':'pausada'; saveData(); closeModal(); render(); showToast(t.status==='engavetada'?'Esta tarefa entrou em Engavetadas para continuar visível.':'Tarefa pausada e mantida na área especial.');
  }

  function makeChatPrompt(item,reason,available) {
    return `Estou usando um aplicativo de rotina para me ajudar a destravar uma tarefa.\n\nTarefa: ${item.title}\nÁrea: ${CATEGORY_META[item.category]?.label||'Outros'}\nDescrição: ${item.description||'Não informada'}\nPróximo passo atual: ${item.nextAction||'Não definido'}\nPrazo: ${item.deadline||item.date||'Não informado'}\nImportância: ${item.importance||3}/5\nPausas: ${item.pauses||0}\nReagendamentos: ${item.reschedules||0}\nTempo disponível agora: ${available} minutos\nMinha energia: ${data.settings.activeEnergy}\nMotivo do bloqueio: ${reason}\nPróximo compromisso: ${currentAndNext().next[0]?.title||'Nenhum compromisso imediato identificado'}\n\nAjude-me de forma direta, sem motivação genérica. Divida a tarefa em passos pequenos e me diga apenas o primeiro passo concreto que devo executar agora.`;
  }

  async function copyAndOpenChatGPT(text) {
    try { await navigator.clipboard.writeText(text); showToast('Contexto copiado. Cole na conversa que será aberta.'); }
    catch { window.prompt('Copie este texto:',text); }
    window.open('https://chatgpt.com/','_blank','noopener');
  }

  function checkNotifications() {
    if (!data.profile.notifications || Notification.permission!=='granted') return;
    const date=todayKey(); const now=nowMinutes();
    modeFilteredItems(date).filter(i=>!i.done).forEach(item=>{
      const diff=minutesOf(item.time)-now; const key=`${date}_${item.id}_${diff}`;
      let should=false;
      if(['igreja','japones'].includes(item.category)&&[30,10,0].includes(diff)) should=true;
      else if(['alimentacao','academia','organizacao'].includes(item.category)&&[10,0].includes(diff)) should=true;
      else if(item.type==='task'&&item.importance>=4&&[15,0,-10].includes(diff)) should=true;
      if(should&&!data.notificationLog[key]) {
        new Notification(item.title,{body:item.nextAction||`Horário planejado: ${item.time}`,icon:'assets/icons/icon-192.png',tag:item.id});
        data.notificationLog[key]=Date.now(); saveData();
      }
    });
  }

  function exportData() {
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`rotina-backup-${todayKey()}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  document.addEventListener('click', async event => {
    const nav=event.target.closest('[data-nav]'); if(nav){ if(nav.dataset.nav==='critical-problem'){openModal('critical-problem',{id:openCriticalProblem()?.id});return;} navigate(nav.dataset.nav); return; }
    const close=event.target.closest('[data-close-modal]'); if(close){closeModal();return;}
    if(event.target.matches('[data-close-backdrop]')){closeModal();return;}
    const onboardNext=event.target.closest('[data-onboard-next]'); if(onboardNext){onboardingStep++;render();return;}
    const onboardFinish=event.target.closest('[data-onboard-finish]'); if(onboardFinish){data.profile.configured=true;saveData();sessionStorage.setItem(SESSION_UNLOCK,'1');route='today';render();return;}
    const pinKey=event.target.closest('[data-pin]'); if(pinKey){ if(pinBuffer.length<(data.profile.pinHashLength||4))pinBuffer+=pinKey.dataset.pin;renderLock();return;}
    if(event.target.closest('[data-pin-clear]')){pinBuffer=pinBuffer.slice(0,-1);renderLock();return;}
    if(event.target.closest('[data-pin-submit]')){const h=await hashText(pinBuffer);if(h===data.profile.pinHash){sessionStorage.setItem(SESSION_UNLOCK,'1');pinBuffer='';render();}else{pinBuffer='';showToast('PIN incorreto.');renderLock();}return;}
    if(event.target.closest('[data-reset-pin]')){if(confirm('Isso reiniciará apenas a proteção por PIN, mas exige apagar os dados locais por segurança. Exporte um backup antes. Continuar?')){localStorage.removeItem(STORAGE_KEY);location.reload();}return;}
    const energy=event.target.closest('[data-energy]'); if(energy){data.settings.activeEnergy=energy.dataset.energy;saveData();render();return;}
    const agendaMode=event.target.closest('[data-agenda-mode]'); if(agendaMode){data.settings.agendaMode=agendaMode.dataset.agendaMode;saveData();render();return;}
    const agendaDate=event.target.closest('[data-agenda-date]'); if(agendaDate){data.settings.agendaDate=agendaDate.dataset.agendaDate;saveData();render();return;}
    const shift=event.target.closest('[data-shift-date]'); if(shift){const amount=Number(shift.dataset.shiftDate);data.settings.agendaDate=localDate(addDays(parseLocalDate(data.settings.agendaDate),amount));saveData();render();return;}
    const account=event.target.closest('[data-account]'); if(account){data.settings.financeAccount=account.dataset.account;saveData();render();return;}
    const theme=event.target.closest('[data-theme-choice]'); if(theme){data.profile.theme=theme.dataset.themeChoice;saveData();render();return;}
    const openItem=event.target.closest('[data-open-item]'); if(openItem){openModal(openItem.dataset.type,{id:openItem.dataset.openItem,date:data.settings.agendaDate});return;}
    const milestone=event.target.closest('[data-milestone]'); if(milestone){const p=data.projects.find(x=>x.id===milestone.dataset.project);const m=p?.milestones.find(x=>x.id===milestone.dataset.milestone);if(m){m.done=!m.done;saveData();if(m.done)dopamine(m.title,15);render();}return;}
    const toggleShopping=event.target.closest('[data-toggle-shopping]'); if(toggleShopping){const i=data.shopping.find(x=>x.id===toggleShopping.dataset.toggleShopping);if(i){i.bought=!i.bought;saveData();render();}return;}
    const toggleBill=event.target.closest('[data-toggle-bill]'); if(toggleBill){const b=data.bills.find(x=>x.id===toggleBill.dataset.toggleBill);if(b){b.paid=!b.paid;saveData();render();}return;}
    const foodResult=event.target.closest('[data-food-result-index]');
    if(foodResult&&mealBuilder){mealBuilder.selected=mealBuilder.results[Number(foodResult.dataset.foodResultIndex)];mealBuilder.grams=100;renderModal();setTimeout(()=>document.getElementById('meal-food-grams')?.select(),0);return;}
    const editMealItem=event.target.closest('[data-edit-meal-item]');
    if(editMealItem&&mealBuilder){beginMealItemEdit(Number(editMealItem.dataset.editMealItem));renderModal();setTimeout(()=>document.getElementById('meal-food-grams')?.select(),0);return;}
    const removeMealItem=event.target.closest('[data-remove-meal-item]');
    if(removeMealItem&&mealBuilder){
      const index=Number(removeMealItem.dataset.removeMealItem);
      mealBuilder.items.splice(index,1);
      if(mealBuilder.editingItemIndex===index){mealBuilder.editingItemIndex=null;mealBuilder.selected=null;}
      else if(Number.isInteger(mealBuilder.editingItemIndex)&&mealBuilder.editingItemIndex>index)mealBuilder.editingItemIndex--;
      renderModal();return;
    }
    const action=event.target.closest('[data-action]');
    if(action){
      const id=action.dataset.id, type=action.dataset.type, index=Number(action.dataset.index);
      switch(action.dataset.action){
        case 'open-day-mode': openModal('day-mode',{date:todayKey()}); break;
        case 'open-critical-problem': openModal('critical-problem',{id:id||openCriticalProblem()?.id}); break;
        case 'toggle-problem-action': {
          const problem=(data.criticalProblems||[]).find(p=>p.id===id);const item=problem?.nextActions?.[index];
          if(problem&&item){item.done=!item.done;item.completedAt=item.done?Date.now():null;problem.updatedAt=Date.now();saveData();openModal('critical-problem',{id});if(item.done)dopamine(item.title,20);render();}
        } break;
        case 'delete-problem-action': {
          const problem=(data.criticalProblems||[]).find(p=>p.id===id);const item=problem?.nextActions?.[index];
          if(problem&&item&&confirm(`Excluir a ação “${item.title}”?`)){problem.nextActions.splice(index,1);problem.updatedAt=Date.now();saveData();openModal('critical-problem',{id});render();}
        } break;
        case 'toggle-problem-status': {
          const problem=(data.criticalProblems||[]).find(p=>p.id===id);if(problem){problem.status=problem.status==='resolvido'?'acompanhamento':'resolvido';problem.updatedAt=Date.now();saveData();openModal('critical-problem',{id});render();showToast(problem.status==='resolvido'?'Problema marcado como resolvido.':'Problema reaberto.');}
        } break;
        case 'add-water': addWater(); break;
        case 'quick-meal': openModal('meal'); break;
        case 'open-notes': openModal('notes'); setTimeout(()=>document.querySelector('#note-form textarea')?.focus(),0); break;
        case 'edit-note': openModal('note-edit',{id}); break;
        case 'toggle-note-pin': {const note=(data.notes||[]).find(n=>n.id===id);if(note){note.pinned=!note.pinned;note.updatedAt=Date.now();saveData();openModal('notes');}} break;
        case 'delete-note': if(confirm('Excluir esta anotação?')){data.notes=(data.notes||[]).filter(n=>n.id!==id);saveData();openModal('notes');showToast('Anotação excluída.');} break;
        case 'note-to-task': {const note=(data.notes||[]).find(n=>n.id===id);if(note){const now=new Date();createTask({title:noteTitle(note.content),description:note.content,category:'outros',date:todayKey(),time:`${pad(now.getHours())}:${pad(now.getMinutes())}`,deadline:todayKey(),importance:3,urgency:2,energy:'media',duration:10,nextAction:'Releia a anotação e defina o primeiro passo concreto.'});data.notes=data.notes.filter(n=>n.id!==id);saveData();closeModal();render();showToast('Anotação transformada em tarefa para hoje.');}} break;
        case 'clear-selected-food': if(mealBuilder){mealBuilder.selected=null;mealBuilder.editingItemIndex=null;renderModal();} break;
        case 'add-selected-food': if(mealBuilder?.selected){
          const selected={...mealBuilder.selected};const grams=Math.max(1,Number(mealBuilder.grams||100));const calc=foodForGrams(selected,grams);
          const item={id:Number.isInteger(mealBuilder.editingItemIndex)?(mealBuilder.items[mealBuilder.editingItemIndex]?.id||uid('mealitem')):uid('mealitem'),foodId:selected.id||'',code:selected.code||'',name:selected.name,brand:selected.brand||'',grams,...calc,source:selected.source||'manual'};
          const wasEditing=Number.isInteger(mealBuilder.editingItemIndex);
          if(wasEditing)mealBuilder.items[mealBuilder.editingItemIndex]=item;else mealBuilder.items.push(item);
          rememberFood(selected);mealBuilder.selected=null;mealBuilder.editingItemIndex=null;mealBuilder.query='';mealBuilder.results=[];renderModal();
          setTimeout(()=>document.getElementById('meal-builder-items')?.scrollIntoView({behavior:'smooth',block:'nearest'}),0);
          showToast(`${selected.name} ${wasEditing?'atualizado':'adicionado'}. Agora há ${mealBuilder.items.length} alimento${mealBuilder.items.length===1?'':'s'} na refeição.`);
        } break;
        case 'toggle-manual-food': if(mealBuilder){mealBuilder.manual=!mealBuilder.manual;renderModal();} break;
        case 'add-manual-food': if(mealBuilder){const name=document.getElementById('manual-food-name')?.value.trim();const grams=Math.max(1,Number(document.getElementById('manual-food-grams')?.value||100));const food={id:uid('manual'),name,brand:'Inserido manualmente',kcal:Number(document.getElementById('manual-food-kcal')?.value||0),protein:Number(document.getElementById('manual-food-protein')?.value||0),carbs:Number(document.getElementById('manual-food-carbs')?.value||0),fat:Number(document.getElementById('manual-food-fat')?.value||0),source:'manual'};if(!name){showToast('Informe o nome do alimento.');break;}const calc=foodForGrams(food,grams);mealBuilder.items.push({id:uid('mealitem'),foodId:food.id,name:food.name,brand:food.brand,grams,...calc,source:'manual'});rememberFood(food);mealBuilder.manual=false;renderModal();setTimeout(()=>document.getElementById('meal-builder-items')?.scrollIntoView({behavior:'smooth',block:'nearest'}),0);showToast(`${name} adicionado. Agora há ${mealBuilder.items.length} alimento${mealBuilder.items.length===1?'':'s'} na refeição.`);} break;
        case 'save-meal': saveMealBuilder(); break;
        case 'edit-meal': openModal('meal',{id}); break;
        case 'edit-saved-meal-item': openModal('meal',{id,editIndex:index});setTimeout(()=>document.getElementById('meal-food-grams')?.select(),0);break;
        case 'delete-saved-meal-item': {
          const meal=data.meals.find(m=>m.id===id);const item=meal?.items?.[index];
          if(meal&&item&&confirm(`Excluir ${item.name} desta refeição?`)){
            meal.items.splice(index,1);
            if(meal.items.length){recalculateMeal(meal);saveData();openModal('meal-details',{id});render();showToast('Alimento excluído e totais recalculados.');}
            else if(confirm('A refeição ficou sem alimentos. Excluir a refeição inteira?')){data.meals=data.meals.filter(m=>m.id!==id);saveData();closeModal();render();showToast('Refeição excluída.');}
            else {recalculateMeal(meal);saveData();openModal('meal',{id});showToast('Adicione outro alimento antes de salvar.');}
          }
        } break;
        case 'delete-meal-record': if(confirm('Excluir esta refeição e todos os alimentos registrados nela?')){data.meals=data.meals.filter(m=>m.id!==id);saveData();closeModal();render();showToast('Refeição excluída.');} break;
        case 'add-food': openModal('food'); break;
        case 'add-shopping': openModal('shopping'); break;
        case 'add-bill': openModal('bill'); break;
        case 'update-balance': openModal('balance'); break;
        case 'log-weight': openModal('weight'); break;
        case 'log-workout': openModal('workout'); break;
        case 'complete-item': completeItem(id,type); break;
        case 'start-item': startFocus(id,type); break;
        case 'open-active-focus': if(data.focusSession)openModal('focus'); break;
        case 'open-trendwear-board': openModal('trendwear-board'); break;
        case 'cancel-focus': if(confirm('Encerrar este cronômetro? A tarefa continuará disponível.')){data.focusSession=null;saveData();closeModal();render();} break;
        case 'pause-item': pauseItem(id,type); break;
        case 'help-item': openModal('help',{id,type}); break;
        case 'reschedule-item': openModal('reschedule',{id}); break;
        case 'force-reschedule': openModal('forced-reschedule',{id}); break;
        case 'five-minute': {const t=data.tasks.find(x=>x.id===id);if(t)startFocus(id,'task','five');} break;
        case 'break-task': {const t=data.tasks.find(x=>x.id===id);if(t){t.nextAction='Execute apenas a primeira parte desta tarefa durante cinco minutos.';t.duration=Math.min(t.duration||25,10);t.status='planejada';saveData();closeModal();render();showToast('A tarefa foi reduzida para um primeiro passo de até 10 minutos.');}} break;
        case 'block-task': {const t=data.tasks.find(x=>x.id===id);if(t){t.status='bloqueada';saveData();closeModal();render();showToast('Tarefa marcada como bloqueada e mantida visível.');}} break;
        case 'energy-suggestion': openModal('energy'); break;
        case 'show-project': openModal('project',{id:action.dataset.project}); break;
        case 'milestone-task': {const p=data.projects.find(x=>x.id===action.dataset.project);const m=p?.milestones.find(x=>x.id===action.dataset.milestone);if(m){const t=createTask({title:m.title,description:`Etapa do projeto ${p.name}.`,category:p.id==='quadroja'?'quadroja':'trendwear',projectId:p.id,date:localDate(addDays(new Date(),1)),time:'18:30',deadline:localDate(addDays(new Date(),7)),importance:4,urgency:2,energy:'media',duration:25,nextAction:`Definir o primeiro passo para: ${m.title}`,moneyRequired:m.cost||0});closeModal();showToast('Etapa adicionada como tarefa.');navigate('agenda');}} break;
        case 'weekly-review': openModal('weekly'); break;
        case 'enable-notifications': if(!('Notification'in window))showToast('Este navegador não oferece notificações.');else{const perm=await Notification.requestPermission();showToast(perm==='granted'?'Notificações autorizadas.':'Permissão não concedida.');} break;
        case 'export-data': exportData(); break;
        case 'change-pin': openModal('pin-change'); break;
        case 'lock-now': sessionStorage.removeItem(SESSION_UNLOCK);render();break;
        case 'reset-app': if(confirm('Apagar todos os dados locais do ROTINA? Esta ação não pode ser desfeita.')){localStorage.removeItem(STORAGE_KEY);sessionStorage.clear();location.reload();}break;
        case 'delete-task': if(confirm('Excluir esta tarefa?')){data.tasks=data.tasks.filter(x=>x.id!==id);saveData();closeModal();render();}break;
        case 'new-project': showToast('Para manter o app simples, novos projetos serão adicionados em uma próxima revisão. Trendwear e Quadro Já já estão completos.');break;
      }
      return;
    }
    const openMeal=event.target.closest('[data-open-meal]');if(openMeal){openModal('meal-details',{id:openMeal.dataset.openMeal});return;}
    const editFood=event.target.closest('[data-edit-food]');if(editFood){openModal('food',{id:editFood.dataset.editFood});return;}
    const deleteFood=event.target.closest('[data-delete-food]');if(deleteFood&&confirm('Remover este alimento do estoque?')){data.inventory=data.inventory.filter(x=>x.id!==deleteFood.dataset.deleteFood);saveData();render();return;}
    const deleteShopping=event.target.closest('[data-delete-shopping]');if(deleteShopping){data.shopping=data.shopping.filter(x=>x.id!==deleteShopping.dataset.deleteShopping);saveData();render();return;}
    const deleteBill=event.target.closest('[data-delete-bill]');if(deleteBill){data.bills=data.bills.filter(x=>x.id!==deleteBill.dataset.deleteBill);saveData();render();return;}
    const deleteWorkout=event.target.closest('[data-delete-workout]');if(deleteWorkout){data.workouts=data.workouts.filter(x=>x.id!==deleteWorkout.dataset.deleteWorkout);saveData();render();return;}
    const deleteWeight=event.target.closest('[data-delete-weight]');if(deleteWeight){data.weights=data.weights.filter(x=>x.id!==deleteWeight.dataset.deleteWeight);saveData();render();return;}
    const focusToggle=event.target.closest('[data-focus-toggle]');if(focusToggle){toggleFocusClock(focusToggle);return;}
  });

  document.addEventListener('keydown', event=>{
    if(event.key!=='Enter'||!mealBuilder)return;
    if(event.target.id==='food-search-input'){
      event.preventDefault();
      const first=mealBuilder.results?.[0];
      if(first){mealBuilder.selected=first;mealBuilder.grams=100;renderModal();setTimeout(()=>document.getElementById('meal-food-grams')?.select(),0);}
      else showToast('Digite ao menos duas letras e escolha um resultado.');
      return;
    }
    if(event.target.id==='meal-food-grams'){
      event.preventDefault();
      document.querySelector('[data-action="add-selected-food"]')?.click();
    }
  });

  document.addEventListener('input', event=>{
    if(event.target.id==='food-search-input'){scheduleFoodSearch(event.target.value);return;}
    if(event.target.id==='meal-food-grams'&&mealBuilder?.selected){mealBuilder.grams=Math.max(1,Number(event.target.value||1));const calc=foodForGrams(mealBuilder.selected,mealBuilder.grams);const preview=document.getElementById('meal-nutrition-preview');if(preview)preview.innerHTML=`<div><strong>${calc.calories}</strong><span>kcal</span></div><div><strong>${calc.protein}</strong><span>proteína</span></div><div><strong>${calc.carbs}</strong><span>carboidrato</span></div><div><strong>${calc.fat}</strong><span>gordura</span></div>`;return;}
    if(event.target.id==='meal-name'&&mealBuilder){mealBuilder.name=event.target.value;return;}
    if(event.target.id==='meal-time'&&mealBuilder){mealBuilder.time=event.target.value;return;}
  });

  document.addEventListener('change', event=>{
    if(event.target.id==='agenda-date'){data.settings.agendaDate=event.target.value;saveData();render();}
    if(event.target.id==='import-data'){
      const file=event.target.files?.[0]; if(!file)return; const reader=new FileReader(); reader.onload=()=>{try{const imported=JSON.parse(reader.result);if(!imported.profile||!imported.tasks)throw new Error('Arquivo inválido');data=imported;saveData();showToast('Backup importado.');setTimeout(()=>location.reload(),800);}catch(e){showToast('Não foi possível importar este arquivo.');}};reader.readAsText(file);
    }
  });

  document.addEventListener('submit', async event=>{
    event.preventDefault(); const form=event.target; const formId=form.getAttribute('id'); const fd=new FormData(form); const obj=Object.fromEntries(fd.entries());
    if(formId==='onboard-pin'){
      if(!/^\d{4}$|^\d{6}$/.test(obj.pin)){showToast('Use quatro ou seis números.');return;}
      if(obj.pin!==obj.confirm){showToast('Os PINs não conferem.');return;}
      data.profile.name=obj.name.trim()||'Luan'; data.profile.pinHash=await hashText(obj.pin); data.profile.pinHashLength=obj.pin.length; saveData(); onboardingStep=3; render(); return;
    }
    if(formId==='note-form'){
      const content=String(obj.content||'').trim();if(!content){showToast('Digite alguma coisa para salvar.');return;}
      data.notes.push({id:uid('note'),content,pinned:false,createdAt:Date.now(),updatedAt:Date.now()});saveData();openModal('notes');showToast('Anotação salva.');setTimeout(()=>document.querySelector('#note-form textarea')?.focus(),0);return;
    }
    if(formId==='note-edit-form'){
      const note=(data.notes||[]).find(n=>n.id===obj.id);if(note){note.content=String(obj.content||'').trim();note.pinned=fd.has('pinned');note.updatedAt=Date.now();saveData();openModal('notes');showToast('Anotação atualizada.');}return;
    }
    if(formId==='day-mode-form'){
      setDayMode(obj.date,obj.mode,obj.reason,obj.expected);closeModal();render();
      const meta=DAY_MODE_META[obj.mode]||DAY_MODE_META.normal;
      showToast(obj.date===todayKey()?`${meta.icon} ${meta.label} aplicado hoje.`:`${meta.icon} ${meta.label} preparado para amanhã.`);return;
    }
    if(formId==='problem-action-form'){
      const problem=(data.criticalProblems||[]).find(p=>p.id===obj.id);const title=String(obj.title||'').trim();
      if(problem&&title){problem.nextActions.push({id:uid('problem-action'),title,done:false,createdAt:Date.now(),completedAt:null});problem.updatedAt=Date.now();saveData();openModal('critical-problem',{id:problem.id});showToast('Próximo passo adicionado.');}return;
    }
    if(formId==='problem-history-form'){
      const problem=(data.criticalProblems||[]).find(p=>p.id===obj.id);const text=String(obj.text||'').trim();
      if(problem&&text){problem.history.push({id:uid('problem-history'),text,createdAt:Date.now()});problem.updatedAt=Date.now();saveData();openModal('critical-problem',{id:problem.id});showToast('Atualização registrada.');}return;
    }
    if(formId==='task-form'){
      createTask({...obj,moneyDependent:fd.has('moneyDependent')}); showToast('Tarefa salva e mantida visível na agenda.');navigate('today'); return;
    }
    if(formId==='quick-capture'){
      const parsed=parseQuickTask(obj.text); createTask(parsed); form.reset(); showToast(`Tarefa criada para ${formatDate(parsed.date)} às ${parsed.time}.`); render(); return;
    }
    if(formId==='trendwear-quick-form'||formId==='trendwear-task-form'){
      const now=new Date();
      createTask({title:obj.title,description:'Pendência operacional da Trendwear.',category:'trendwear',projectId:'trendwear',date:todayKey(),time:`${pad(now.getHours())}:${pad(now.getMinutes())}`,deadline:todayKey(),importance:Number(obj.importance||4),urgency:Number(obj.importance||4),energy:'media',duration:Number(obj.duration||10),nextAction:obj.nextAction||'Abrir o contexto e executar o primeiro passo concreto.'});
      showToast('Pendência da Trendwear adicionada para hoje.');
      if(formId==='trendwear-task-form') openModal('trendwear-board'); else render();
      return;
    }
    if(formId==='meal-form'){
      if(document.activeElement?.id==='food-search-input'||document.activeElement?.id==='meal-food-grams')return;
      if(!mealBuilder?.items?.length){showToast('Adicione pelo menos um alimento.');return;}
      mealBuilder.name=obj.name||mealBuilder.name;mealBuilder.time=obj.time||mealBuilder.time;saveMealBuilder();return;
    }
    if(formId==='food-form'){
      const item={id:obj.id||uid('food'),name:obj.name,quantity:Number(obj.quantity),unit:obj.unit,calories:Number(obj.calories),protein:Number(obj.protein),location:obj.location,createdAt:Date.now()};const idx=data.inventory.findIndex(x=>x.id===item.id);if(idx>=0)data.inventory[idx]={...data.inventory[idx],...item};else data.inventory.push(item);saveData();closeModal();render();showToast('Estoque atualizado.');return;
    }
    if(formId==='shopping-form'){
      data.shopping.push({id:uid('shop'),name:obj.name,qty:obj.qty,priority:obj.priority,estimated:Number(obj.estimated||0),bought:false});saveData();closeModal();render();return;
    }
    if(formId==='bill-form'){
      data.bills.push({id:uid('bill'),name:obj.name,amount:Number(obj.amount),dueDate:obj.dueDate,accountId:obj.accountId,paid:false,createdAt:Date.now()});saveData();closeModal();render();return;
    }
    if(formId==='balance-form'){
      const a=activeAccount();a.balance=Number(obj.balance);a.updatedAt=Date.now();saveData();closeModal();render();showToast('Saldo atualizado sem misturar contas.');return;
    }
    if(formId==='weight-form'){
      data.weights.push({id:uid('weight'),date:obj.date,weight:Number(obj.weight),notes:obj.notes});data.profile.weight=Number(obj.weight);saveData();closeModal();render();return;
    }
    if(formId==='workout-form'){
      data.workouts.push({id:uid('workout'),date:obj.date,duration:Number(obj.duration),notes:obj.notes});saveData();closeModal();dopamine('Treino registrado',25);render();return;
    }
    if(formId==='gratitude-form'){
      const entry={id:uid('gratitude'),date:todayKey(),items:[obj.one,obj.two,obj.three],prayer:obj.prayer};const idx=data.gratitude.findIndex(g=>g.date===todayKey());if(idx>=0)data.gratitude[idx]=entry;else data.gratitude.push(entry);setRoutineDone(`routine_devotional_${todayKey()}`,todayKey(),true);saveData();showToast('Devocional salvo. Seu dia pode começar.');navigate('today');return;
    }
    if(formId==='daily-review'){
      const entry={id:uid('review'),date:todayKey(),wins:obj.wins,mind:obj.mind,energy:obj.energy,clothes:fd.has('clothes'),createdAt:Date.now()};const idx=data.dailyReviews.findIndex(r=>r.date===todayKey());if(idx>=0)data.dailyReviews[idx]=entry;else data.dailyReviews.push(entry);saveData();showToast('Revisão salva. Amanhã você não começa do zero.');render();return;
    }
    if(formId==='reschedule-form'||formId==='forced-reschedule-form'){
      const t=data.tasks.find(x=>x.id===obj.id);if(t){const protectedMode=['crisis','recovery'].includes(activeDayMode());t.date=obj.date;t.time=obj.time;t.lastRescheduleReason=obj.reason;if(protectedMode){t.protectedReschedules=(t.protectedReschedules||0)+1;t.status='reagendada';}else{t.reschedules=(t.reschedules||0)+1;t.status=t.reschedules>=2?'engavetada':'reagendada';}saveData();closeModal();render();showToast(protectedMode?'Tarefa movida sem penalização por causa do modo do dia.':t.status==='engavetada'?'Tarefa reagendada e marcada como possível engavetamento.':'Tarefa reagendada uma vez.');}return;
    }
    if(formId==='help-form'){
      const item=obj.type==='task'?data.tasks.find(x=>x.id===obj.id):dayItems(todayKey()).find(x=>x.id===obj.id);if(item)await copyAndOpenChatGPT(makeChatPrompt(item,obj.reason,obj.available));return;
    }
    if(formId==='goals-form'){
      data.profile.calorieTarget=Number(obj.calorieTarget);data.profile.waterTarget=Number(obj.waterTarget);data.profile.cupSize=Number(obj.cupSize);data.profile.weight=Number(obj.weight);saveData();showToast('Metas atualizadas.');render();return;
    }
    if(formId==='pin-change-form'){
      if(!/^\d{4}$|^\d{6}$/.test(obj.pin)||obj.pin!==obj.confirm){showToast('Confira o PIN e a confirmação.');return;}data.profile.pinHash=await hashText(obj.pin);data.profile.pinHashLength=obj.pin.length;saveData();closeModal();showToast('PIN alterado.');return;
    }
    if(formId==='weekly-review-form'){
      data.weeklyReviews.push({id:uid('week'),date:todayKey(),worked:obj.worked,change:obj.change,createdAt:Date.now()});saveData();closeModal();showToast('Revisão semanal salva.');return;
    }
  });

  function toggleFocusClock(button) {
    const session=data.focusSession;if(!session)return;
    const left=focusSecondsLeft(session);
    if(session.running){
      session.remainingSeconds=left;
      session.running=false;
      session.startedAt=null;
      button.textContent='▶ Continuar';
    } else if(left>0) {
      session.remainingSeconds=left;
      session.running=true;
      session.startedAt=Date.now();
      session.finishedNotified=false;
      button.textContent='Ⅱ Pausar';
    }
    saveData();
    updateFocusUI();
  }

  function updateFocusUI() {
    const session=data.focusSession;
    if(!session)return;
    const seconds=focusSecondsLeft(session);
    document.querySelectorAll('#focus-clock,[data-focus-dock-clock]').forEach(el=>el.textContent=focusClockText(seconds));
    const state=document.querySelector('[data-focus-state]');
    if(state) state.textContent=seconds<=0?'Encerrado':session.running?'Rodando mesmo com a janela fechada':'Pausado';
    document.querySelectorAll('[data-focus-close]').forEach(b=>b.textContent=session.running&&seconds>0?'Fechar e continuar':'Fechar');
    document.querySelectorAll('.focus-pulse').forEach(p=>p.classList.toggle('active',Boolean(session.running&&seconds>0)));
    if(seconds<=0 && session.running){
      session.remainingSeconds=0;session.running=false;session.startedAt=null;
      if(!session.finishedNotified){session.finishedNotified=true;playCompletionSound();showToast('Bloco de foco encerrado. Decida concluir ou continuar.');}
      saveData();
      document.querySelectorAll('[data-focus-toggle]').forEach(b=>b.textContent='Tempo concluído');
    }
  }

  window.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-lastRender>60000)render();});
  window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY){data=loadData();render();}});
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(data.profile.theme==='auto')applyTheme();});

  if ('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn));
  setInterval(checkNotifications,60000);
  setInterval(updateFocusUI,1000);

  const params=new URLSearchParams(location.search);
  if(params.get('action')==='water'&&data.profile.configured){setTimeout(()=>addWater(),500);}
  applyTheme();
  render();
})();
