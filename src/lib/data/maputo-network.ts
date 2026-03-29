import type {
	Audience,
	CommuterScenario,
	FleetOperation,
	GovernmentWorkflow,
	HotspotCluster,
	Incident,
	IncidentCategory,
	IncidentSeverity,
	KeyMetric,
	MobilityCorridor,
	MovaMockData,
	PlatformMetadata,
	Recommendation,
	SignalMix,
	SignalSource,
	Stop,
	StopStatus,
	TransitRoute,
	TransitStop,
	TransitMode,
	Urgency
} from '$lib/types';

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

const priorityWeight: Record<Urgency, number> = {
	low: 0,
	moderate: 1,
	high: 2,
	critical: 3
};

const MOVA_PLATFORM: PlatformMetadata = {
	name: 'Mova',
	strapline: 'Uma camada unica de inteligencia de mobilidade para cidadaos, operadores e equipas municipais.',
	summary:
		'Um mock de mobilidade centrado em Maputo que combina pressao nos corredores, visibilidade do transporte publico e apoio a decisao por audiencia numa unica superficie operacional partilhada.',
	city: 'Maputo + Matola',
	liveWindowLabel: 'Estado mock em direto · atualizado nos ultimos 5 minutos',
	trustNotes: [
		'A confianca e a atualizacao dos dados estao visiveis em todos os corredores principais.',
		'Os contributos da comunidade sao combinados com sondas automaticas e verificacao operacional.',
		'As recomendacoes mudam consoante a audiencia, mas todas as vistas permanecem ancoradas ao mesmo estado da cidade.'
	],
	sourceChannels: [
		{
			id: 'automated',
			label: 'Sondas automaticas',
			description:
				'Telemoveis de condutores, localizadores de frota e feeds AVL contribuem com rastos continuos de movimento em toda a cidade.'
		},
		{
			id: 'crowdsourced',
			label: 'Validacao da comunidade',
			description:
				'Passageiros, condutores e despachantes confirmam deslocacao de paragens, atrasos e pressao de embarque quase em tempo real.'
		},
		{
			id: 'operator',
			label: 'Verificacao operacional',
			description:
				'Equipas de frota, TPM e centros de controlo validam incidentes de elevado impacto antes da escalada.'
		}
	],
	dashboards: [
		{
			audience: 'b2c',
			label: 'Cidadao',
			headline: 'Mova-se em Maputo com menos improviso.',
			summary:
				'Mostra alternativas de rota, horario de saida, contexto de seguranca e visibilidade do transporte publico para deslocacoes diarias.',
			defaultCorridorId: 'av-mocambique',
			focusIds: ['av-mocambique', 'combatentes-spine', 'julius-nyerere']
		},
		{
			audience: 'b2b',
			label: 'Empresa',
			headline: 'Proteja a fiabilidade da frota e a margem operacional.',
			summary:
				'Transforma a pressao dos corredores em decisoes de despacho, margens de ETA e controlo da exposicao a custos para operacoes empresariais.',
			defaultCorridorId: 'n4-matola',
			focusIds: ['n4-matola', 'combatentes-spine', 'marginal']
		},
		{
			audience: 'b2g',
			label: 'Governo',
			headline: 'Veja os pontos de estrangulamento a tempo de agir.',
			summary:
				'Apoia a gestao de corredores, a resposta a incidentes e a priorizacao de infraestrutura a partir de uma unica vista da cidade.',
			defaultCorridorId: 'combatentes-spine',
			focusIds: ['combatentes-spine', 'marginal', 'n4-matola']
		}
	]
};

export const MAPUTO_CORRIDORS: MobilityCorridor[] = [
	{
		id: 'av-mocambique',
		name: 'Av. de Mocambique',
		zone: 'Zimpeto -> Combatentes',
		description:
			'Eixo pendular principal do norte, transportando fluxos intensos de dias uteis para o centro de Maputo.',
		serviceProfile: 'Corredor pendular de alta densidade',
		routeWaypoints: [
			[-25.879, 32.543],
			[-25.9031, 32.5579],
			[-25.9311, 32.5743],
			[-25.946, 32.582]
		],
		metrics: {
			speed: 16,
			congestion: 91,
			delay: 18,
			liveVehicles: 12,
			stopCoverage: 77,
			travelTimeMinutes: 42,
			reliability: 58,
			safetyScore: 62
		},
		signalMix: { automated: 16, crowdsourced: 11, operator: 4 },
		dataQuality: { confidence: 87, freshnessMinutes: 3 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:10-08:20', '16:40-18:30'],
		linkedTransitRouteIds: ['chapa-005', 'chapa-020'],
		planningUseCases: [
			'Equilibrar os fluxos da manha antes de Combatentes receber excesso de procura de varios corredores alimentadores.',
			'Medir a deslocacao informal das paragens para apoiar zonas de recolha mais seguras e melhor gestao de berma.',
			'Ativar recomendacoes de saida mais cedo para quem segue para a Baixa.'
		],
		audienceNotes: {
			b2c: 'Funciona melhor para quem sai cedo, antes das 06:40. Depois disso, a pressao de embarque e a deslocacao das paragens tornam a chegada menos previsivel.',
			b2b: 'Equipas de terreno e distribuicao no sentido norte-sul precisam de margens maiores, porque as filas começam antes de os incidentes no centro se tornarem visiveis.',
			b2g: 'Este e o sinal mais cedo de pressao a escala da cidade para a procura da manha e deve acionar intervencoes de berma e fluidez em Combatentes.'
		}
	},
	{
		id: 'n4-matola',
		name: 'N4 / Entrada da Matola',
		zone: 'Matola Gare -> Machava',
		description:
			'Porta de entrada industrial que liga a procura pendular da Matola, o acesso a armazens e a logistica entre diferentes zonas da cidade.',
		serviceProfile: 'Porta industrial e pendular',
		routeWaypoints: [
			[-25.921, 32.455],
			[-25.9196, 32.4795],
			[-25.9218, 32.5075],
			[-25.9318, 32.5397]
		],
		metrics: {
			speed: 22,
			congestion: 76,
			delay: 12,
			liveVehicles: 10,
			stopCoverage: 72,
			travelTimeMinutes: 31,
			reliability: 69,
			safetyScore: 64
		},
		signalMix: { automated: 14, crowdsourced: 5, operator: 6 },
		dataQuality: { confidence: 84, freshnessMinutes: 4 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['05:40-07:30', '15:45-17:30'],
		linkedTransitRouteIds: ['chapa-015', 'tpm-matola'],
		planningUseCases: [
			'Coordenar o acesso a portarias industriais com os picos pendulares perto de Machava.',
			'Melhorar as margens de ETA para despacho de armazem e transporte corporativo.',
			'Sinalizar friccao de carga antes que o impacto regresse ao acesso da Matola.'
		],
		audienceNotes: {
			b2c: 'Resulta melhor antes das mudancas de turno. Quando a carga dos armazens coincide com a procura de chapas, os tempos de viagem sobem rapidamente.',
			b2b: 'Este corredor determina a fiabilidade do despacho para frotas logisticas e de servico entre a Matola e o centro de Maputo.',
			b2g: 'Machava deve ser tratada como uma zona de pressao gerida, porque aqui colidem o acesso comercial e a mobilidade publica.'
		}
	},
	{
		id: 'combatentes-spine',
		name: 'Eixo de Combatentes',
		zone: 'Combatentes -> Baixa',
		description:
			'Eixo central de transbordo onde o excesso de embarque e a friccao entre faixas alteram a qualidade do acesso ao centro.',
		serviceProfile: 'Eixo principal de transbordo',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9557, 32.5788],
			[-25.969, 32.572]
		],
		metrics: {
			speed: 18,
			congestion: 88,
			delay: 16,
			liveVehicles: 11,
			stopCoverage: 83,
			travelTimeMinutes: 24,
			reliability: 55,
			safetyScore: 59
		},
		signalMix: { automated: 12, crowdsourced: 8, operator: 5 },
		dataQuality: { confidence: 86, freshnessMinutes: 3 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:50-09:10', '16:20-18:10'],
		linkedTransitRouteIds: ['chapa-005', 'chapa-015', 'chapa-020'],
		planningUseCases: [
			'Detetar excesso de ocupacao na berma antes de bloquear o movimento de passagem para a Baixa.',
			'Coordenar entregas e handoffs no centro para logistica e transporte corporativo.',
			'Priorizar fiscalizacao e gestao temporaria de faixas durante periodos de pico.'
		],
		audienceNotes: {
			b2c: 'Se este eixo estiver instavel, os transbordos para a Baixa tornam-se a principal fonte de incerteza, mesmo quando os corredores de origem parecem normais.',
			b2b: 'As vagas de entrega no centro devem ser calendarizadas em funcao deste corredor, porque pequenas pertubacoes aqui amplificam-se em varias rotas.',
			b2g: 'Este e o ponto de controlo mais sensivel para disciplina de transbordo, acesso a berma e resposta visivel a incidentes no centro.'
		}
	},
	{
		id: 'vinte-quatro-julho',
		name: 'Av. 24 de Julho',
		zone: 'Baixa -> Museu',
		description:
			'Ligacao central que equilibra procura civica, acesso empresarial e movimentos de transbordo em direcao ao Museu.',
		serviceProfile: 'Ligacao civica mista',
		routeWaypoints: [
			[-25.969, 32.572],
			[-25.9677, 32.5751],
			[-25.964, 32.596]
		],
		metrics: {
			speed: 30,
			congestion: 57,
			delay: 7,
			liveVehicles: 8,
			stopCoverage: 91,
			travelTimeMinutes: 15,
			reliability: 81,
			safetyScore: 74
		},
		signalMix: { automated: 9, crowdsourced: 3, operator: 3 },
		dataQuality: { confidence: 89, freshnessMinutes: 6 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['07:10-08:45', '17:00-18:20'],
		linkedTransitRouteIds: ['chapa-020', 'tpm-matola'],
		planningUseCases: [
			'Proteger deslocacoes fiaveis entre zonas da cidade quando o acesso ao centro esta instavel.',
			'Preservar o acesso a servicos para destinos empresariais e civicos em redor do Museu.',
			'Servir como alternativa de menor friccao quando a pressao de embarque no centro aumenta.'
		],
		audienceNotes: {
			b2c: 'Habitualmente e a ligacao central mais limpa para viagens previsiveis para o Museu e destinos civicos proximos.',
			b2b: 'Use-o como alternativa por defeito para movimento empresarial quando sobe a pressao de berma em Combatentes e na Baixa.',
			b2g: 'Este corredor mostra se a mitigacao central esta a funcionar, porque deve manter-se mais estavel do que os eixos com forte transbordo.'
		}
	},
	{
		id: 'marginal',
		name: 'Av. da Marginal',
		zone: 'Costa do Sol -> Museu',
		description:
			'Corredor costeiro cujo desempenho oscila rapidamente com problemas de drenagem, meteorologia e procura de lazer.',
		serviceProfile: 'Distribuidor costeiro',
		routeWaypoints: [
			[-25.918, 32.642],
			[-25.9435, 32.6175],
			[-25.964, 32.596]
		],
		metrics: {
			speed: 34,
			congestion: 49,
			delay: 6,
			liveVehicles: 7,
			stopCoverage: 94,
			travelTimeMinutes: 21,
			reliability: 77,
			safetyScore: 70
		},
		signalMix: { automated: 9, crowdsourced: 3, operator: 3 },
		dataQuality: { confidence: 91, freshnessMinutes: 6 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['07:00-08:30', '17:10-19:00'],
		linkedTransitRouteIds: ['tpm-costa'],
		planningUseCases: [
			'Manter uma alternativa costeira fiavel quando as ligacoes interiores degradam.',
			'Sinalizar eventos de inundacao ou drenagem antes de afetarem rotas de resposta.',
			'Proteger o acesso em dias de evento e a fiabilidade do transporte publico para a orla.'
		],
		audienceNotes: {
			b2c: 'E uma alternativa util para quem se desloca na zona costeira, mas a meteorologia e os problemas de drenagem podem torná-lo pouco fiavel muito depressa.',
			b2b: 'Rotas de elevado valor ou sensiveis ao tempo devem evitar este corredor quando surgem indicadores de inundacao, porque a recuperacao e desigual.',
			b2g: 'A drenagem e a gestao de eventos sao as principais alavancas aqui; o corredor precisa de visibilidade rapida do estado, mais do que fiscalizacao constante.'
		}
	},
	{
		id: 'mao-tse-tung',
		name: 'Av. Mao Tse Tung',
		zone: 'Combatentes -> Museu',
		description:
			'Corredor de alivio de zona intermédia que redistribui procura de Combatentes para o nucleo civico.',
		serviceProfile: 'Corredor de alivio intermédio',
		routeWaypoints: [
			[-25.946, 32.582],
			[-25.9537, 32.5914],
			[-25.964, 32.596]
		],
		metrics: {
			speed: 25,
			congestion: 66,
			delay: 9,
			liveVehicles: 9,
			stopCoverage: 87,
			travelTimeMinutes: 18,
			reliability: 73,
			safetyScore: 71
		},
		signalMix: { automated: 10, crowdsourced: 5, operator: 4 },
		dataQuality: { confidence: 86, freshnessMinutes: 5 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:40-08:10', '16:50-18:20'],
		linkedTransitRouteIds: ['chapa-020'],
		planningUseCases: [
			'Absorver excesso de procura de Combatentes quando os eixos centrais degradam.',
			'Apoiar planeamento de viagens mais seguro para o Museu a partir de origens intermédias.',
			'Preservar acessos secundarios para emergencia e roteamento empresarial.'
		],
		audienceNotes: {
			b2c: 'E uma rota de alivio pratica quando sobe a pressao de embarque no centro, sobretudo para viagens com destino ao Museu.',
			b2b: 'Util para desviar frotas pequenas ou equipas de servico que nao precisam de acesso direto a Baixa.',
			b2g: 'Este corredor mostra se a cidade ainda tem capacidade de alternativa quando Combatentes esta sob pressao.'
		}
	},
	{
		id: 'julius-nyerere',
		name: 'Av. Julius Nyerere',
		zone: 'Museu -> Costa do Sol',
		description:
			'Distribuidor nordeste que liga transbordos no Museu, escolas, procura residencial e a frente costeira.',
		serviceProfile: 'Distribuidor residencial e escolar',
		routeWaypoints: [
			[-25.964, 32.596],
			[-25.9504, 32.6127],
			[-25.9313, 32.6328],
			[-25.918, 32.642]
		],
		metrics: {
			speed: 32,
			congestion: 51,
			delay: 5,
			liveVehicles: 7,
			stopCoverage: 92,
			travelTimeMinutes: 23,
			reliability: 83,
			safetyScore: 79
		},
		signalMix: { automated: 8, crowdsourced: 3, operator: 2 },
		dataQuality: { confidence: 90, freshnessMinutes: 6 },
		targetAudiences: ['b2c', 'b2b', 'b2g'],
		peakWindows: ['06:50-08:00', '15:30-17:10'],
		linkedTransitRouteIds: ['tpm-costa'],
		planningUseCases: [
			'Manter movimentos previsiveis para procura escolar, residencial e costeira.',
			'Servir de alternativa estavel quando a Marginal se torna sensivel a condicoes meteorologicas.',
			'Proteger o acesso da zona este ao interface do Museu e a destinos civicos.'
		],
		audienceNotes: {
			b2c: 'Habitualmente e a opcao mais segura e fiavel para deslocacoes escolares e residenciais da zona costeira para o Museu.',
			b2b: 'E um corredor melhor do que a Marginal para operacoes de servico previsiveis na zona este quando as condicoes estao instaveis.',
			b2g: 'Manter este corredor fiavel ajuda a preservar a resiliencia da rede quando a frente costeira esta perturbada.'
		}
	}
];

export const MAPUTO_TRANSIT_ROUTES: TransitRoute[] = [
	{
		id: 'chapa-005',
		code: '005',
		name: 'Zimpeto - Baixa',
		mode: 'chapa',
		operator: 'Associacao de chapas do norte',
		corridorIds: ['av-mocambique', 'combatentes-spine'],
		stopIds: [
			'zimpeto-terminal',
			'mercado-zimpeto',
			'junta-combatentes',
			'praca-trabalhadores',
			'baixa-central'
		],
		serviceWindow: '05:00-21:00',
		headwayMinutes: [4, 10],
		reliability: 63,
		fareLabel: 'Tarifa em dinheiro, corredor frequente de baixo custo'
	},
	{
		id: 'chapa-015',
		code: '015',
		name: 'Matola Gare - Baixa',
		mode: 'chapa',
		operator: 'Operadores do corredor da Matola',
		corridorIds: ['n4-matola', 'combatentes-spine'],
		stopIds: [
			'matola-gare',
			'machava-junction',
			'machava-terminal',
			'junta-combatentes',
			'baixa-central'
		],
		serviceWindow: '05:00-20:30',
		headwayMinutes: [5, 12],
		reliability: 61,
		fareLabel: 'Tarifa em dinheiro com forte procura pendular'
	},
	{
		id: 'chapa-020',
		code: '020',
		name: 'Combatentes - Museu Alivio',
		mode: 'chapa',
		operator: 'Operadores alimentadores urbanos',
		corridorIds: ['av-mocambique', 'mao-tse-tung', 'vinte-quatro-julho'],
		stopIds: ['junta-combatentes', 'malhangalene', 'museu-hub', 'baixa-central'],
		serviceWindow: '05:30-20:00',
		headwayMinutes: [6, 14],
		reliability: 68,
		fareLabel: 'Rota flexivel de transbordo para ligacoes intermédias'
	},
	{
		id: 'tpm-costa',
		code: 'TPM-Costa',
		name: 'Costa do Sol - Museu',
		mode: 'bus',
		operator: 'TPM',
		corridorIds: ['julius-nyerere', 'marginal'],
		stopIds: ['costa-do-sol', 'triunfo-fringe', 'sommerchield', 'museu-hub'],
		serviceWindow: '05:30-22:00',
		headwayMinutes: [10, 18],
		reliability: 76,
		fareLabel: 'Corredor formal de autocarro com padroes de paragem mais estaveis'
	},
	{
		id: 'tpm-matola',
		code: 'TPM-Matola',
		name: 'Matola Expresso - Museu',
		mode: 'bus',
		operator: 'TPM',
		corridorIds: ['n4-matola', 'vinte-quatro-julho'],
		stopIds: ['matola-gare', 'machava-terminal', 'baixa-central', 'museu-hub'],
		serviceWindow: '05:20-21:10',
		headwayMinutes: [12, 20],
		reliability: 72,
		fareLabel: 'Servico municipal expresso para deslocacoes pendulares e civicas'
	}
];

export const MAPUTO_STOPS: TransitStop[] = [
	{
		id: 'zimpeto-terminal',
		name: 'Terminal do Zimpeto',
		coordinates: [-25.879, 32.543],
		status: 'interchange',
		confidence: 94,
		note: 'Grande interface de transbordo a norte com concentracao recorrente de chapas.',
		corridorIds: ['av-mocambique'],
		transitRouteIds: ['chapa-005']
	},
	{
		id: 'mercado-zimpeto',
		name: 'Mercado do Zimpeto',
		coordinates: [-25.892, 32.551],
		status: 'dynamic',
		confidence: 75,
		note: 'A zona de recolha desloca-se em torno da frente do mercado durante os picos de embarque.',
		corridorIds: ['av-mocambique'],
		transitRouteIds: ['chapa-005']
	},
	{
		id: 'junta-combatentes',
		name: 'Entrocamento de Combatentes',
		coordinates: [-25.946, 32.582],
		status: 'interchange',
		confidence: 97,
		note: 'No critico de transbordo que liga o norte, a Matola, o centro e os movimentos das zonas intermédias.',
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		transitRouteIds: ['chapa-005', 'chapa-015', 'chapa-020']
	},
	{
		id: 'matola-gare',
		name: 'Matola Gare',
		coordinates: [-25.921, 32.455],
		status: 'interchange',
		confidence: 92,
		note: 'Grande ponto de entrada pendular que liga o fluxo da Matola a procura do centro de Maputo.',
		corridorIds: ['n4-matola'],
		transitRouteIds: ['chapa-015', 'tpm-matola']
	},
	{
		id: 'machava-junction',
		name: 'Entrocamento de Machava',
		coordinates: [-25.9248, 32.514],
		status: 'dynamic',
		confidence: 72,
		note: 'Zona informal de embarque que se desloca com os turnos dos armazens e o acesso a berma.',
		corridorIds: ['n4-matola'],
		transitRouteIds: ['chapa-015']
	},
	{
		id: 'machava-terminal',
		name: 'Terminal de Machava',
		coordinates: [-25.9318, 32.5397],
		status: 'confirmed',
		confidence: 88,
		note: 'No de retorno estavel antes de os veiculos entrarem nos corredores de acesso central.',
		corridorIds: ['n4-matola'],
		transitRouteIds: ['chapa-015', 'tpm-matola']
	},
	{
		id: 'baixa-central',
		name: 'Baixa Central',
		coordinates: [-25.969, 32.572],
		status: 'interchange',
		confidence: 95,
		note: 'Interface denso ligado a comercio, ferry, escritorios e atividade logistica.',
		corridorIds: ['combatentes-spine', 'vinte-quatro-julho'],
		transitRouteIds: ['chapa-005', 'chapa-015', 'chapa-020', 'tpm-matola']
	},
	{
		id: 'praca-trabalhadores',
		name: 'Praca dos Trabalhadores',
		coordinates: [-25.9649, 32.5756],
		status: 'dynamic',
		confidence: 70,
		note: 'A zona de recolha de passageiros oscila com o acesso a berma e o excesso de procura em dias de evento.',
		corridorIds: ['combatentes-spine'],
		transitRouteIds: ['chapa-005']
	},
	{
		id: 'museu-hub',
		name: 'Interface do Museu',
		coordinates: [-25.964, 32.596],
		status: 'interchange',
		confidence: 96,
		note: 'Interface principal civico e costeiro para TPM e rotas de alivio de chapas.',
		corridorIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere'],
		transitRouteIds: ['chapa-020', 'tpm-costa', 'tpm-matola']
	},
	{
		id: 'malhangalene',
		name: 'Malhangalene',
		coordinates: [-25.9537, 32.5914],
		status: 'confirmed',
		confidence: 84,
		note: 'Zona de recolha intermédia fiavel, com tempos de espera moderados.',
		corridorIds: ['mao-tse-tung'],
		transitRouteIds: ['chapa-020']
	},
	{
		id: 'sommerchield',
		name: 'Sommerchield',
		coordinates: [-25.9504, 32.6127],
		status: 'confirmed',
		confidence: 82,
		note: 'Paragem residencial usada por trafego escolar, pendulares e utilizadores da TPM.',
		corridorIds: ['julius-nyerere'],
		transitRouteIds: ['tpm-costa']
	},
	{
		id: 'triunfo-fringe',
		name: 'Franja do Triunfo',
		coordinates: [-25.9313, 32.6328],
		status: 'dynamic',
		confidence: 68,
		note: 'A localizacao da paragem desloca-se com a procura da praia e a pressao de estacionamento em berma.',
		corridorIds: ['julius-nyerere', 'marginal'],
		transitRouteIds: ['tpm-costa']
	},
	{
		id: 'costa-do-sol',
		name: 'Costa do Sol',
		coordinates: [-25.918, 32.642],
		status: 'interchange',
		confidence: 90,
		note: 'Ponto de ancoragem de transbordo costeiro com fortes oscilacoes de procura ao fim do dia e ao fim de semana.',
		corridorIds: ['marginal', 'julius-nyerere'],
		transitRouteIds: ['tpm-costa']
	}
];

export const MAPUTO_INCIDENTS: Incident[] = [
	{
		id: 'combatentes-overflow',
		title: 'Excesso de embarque na berma em Combatentes',
		coordinates: [-25.9462, 32.5824],
		severity: 'critical',
		category: 'boarding',
		status: 'active',
		source: 'crowdsourced',
		reportedMinutesAgo: 8,
		summary:
			'O embarque improvisado e a espera em berma estao a invadir as faixas de passagem no entroncamento.',
		confidence: 88,
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		audienceImpact: {
			b2c: 'Espere atrasos nos transbordos e menor previsibilidade para viagens com destino final a Baixa.',
			b2b: 'Entregas no centro e transporte de pessoal devem evitar handoffs imediatos por Combatentes.',
			b2g: 'Isto exige disciplina de berma e gestao visivel do trafego antes de se propagar para a Baixa.'
		},
		responseGuidance: 'Desdobrar gestao de berma, impor limites de permanencia e empurrar o roteamento alternativo pela Mao Tse Tung.'
	},
	{
		id: 'machava-loading-friction',
		title: 'Friccao de carga em Machava',
		coordinates: [-25.9242, 32.515],
		severity: 'disruption',
		category: 'access',
		status: 'active',
		source: 'operator',
		reportedMinutesAgo: 14,
		summary:
			'Os ciclos de acesso de carga e de embarque pendular estao a comprimir a capacidade das faixas perto das portarias dos armazens.',
		confidence: 84,
		corridorIds: ['n4-matola'],
		audienceImpact: {
			b2c: 'As viagens em mudanca de turno estao a abrandar e as posicoes das paragens estao menos estaveis perto de Machava.',
			b2b: 'O despacho de armazem e as frotas de servico devem ampliar as margens antes de entrar em Machava.',
			b2g: 'Esta e uma zona recorrente de conflito de uso misto entre acesso de carga e mobilidade publica.'
		},
		responseGuidance: 'Preparar controlo de acesso a portarias e separar janelas de carga dos picos pendulares.'
	},
	{
		id: 'baixa-curbside-drift',
		title: 'Deslocacao da berma de embarque na Baixa',
		coordinates: [-25.9663, 32.5742],
		severity: 'advisory',
		category: 'boarding',
		status: 'monitoring',
		source: 'crowdsourced',
		reportedMinutesAgo: 17,
		summary:
			'Os pontos de recolha de passageiros deslocaram-se um quarteirao para leste, aumentando os tempos de permanencia junto aos acessos centrais.',
		confidence: 79,
		corridorIds: ['combatentes-spine', 'vinte-quatro-julho'],
		audienceImpact: {
			b2c: 'As viagens para a Baixa continuam possiveis, mas os pontos de embarque podem nao coincidir com a localizacao habitual.',
			b2b: 'Entregas urbanas curtas podem perder tempo no handoff final, mais do que na aproximacao principal.',
			b2g: 'Este e um aviso precoce de procura de berma sem gestao no nucleo do centro.'
		},
		responseGuidance: 'Reforcar as zonas de recolha e monitorizar se a deslocacao regressa a area formal de berma.'
	},
	{
		id: 'marginal-flood-pocket',
		title: 'Bolsa de inundacao na Marginal',
		coordinates: [-25.9439, 32.6178],
		severity: 'disruption',
		category: 'flooding',
		status: 'active',
		source: 'automated',
		reportedMinutesAgo: 12,
		summary:
			'As sondas de velocidade mostram travagens repetidas e mudancas de faixa em torno de um problema localizado de drenagem.',
		confidence: 86,
		corridorIds: ['marginal', 'julius-nyerere'],
		audienceImpact: {
			b2c: 'As viagens costeiras continuam abertas, mas a opcao mais segura e estavel e muitas vezes a Julius Nyerere.',
			b2b: 'Rotas sensiveis ou com restricao temporal devem evitar a Marginal ate a drenagem ser resolvida.',
			b2g: 'A resposta de drenagem aqui protege tanto o acesso costeiro como a resiliencia da rede.'
		},
		responseGuidance: 'Despachar equipas de drenagem e publicar orientacao de alternativa pela Julius Nyerere.'
	},
	{
		id: 'museu-transfer-surge',
		title: 'Pico de transbordos no Museu',
		coordinates: [-25.9643, 32.5958],
		severity: 'disruption',
		category: 'congestion',
		status: 'active',
		source: 'operator',
		reportedMinutesAgo: 10,
		summary:
			'A procura de transbordo esta a acumular ocupacao de berma em torno do interface do Museu.',
		confidence: 83,
		corridorIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere'],
		audienceImpact: {
			b2c: 'Viagens com destino ao Museu devem contar com transbordos mais lentos, mesmo que os corredores de entrada ainda parecam estaveis.',
			b2b: 'Os handoffs na zona do Museu precisam de mais margem de permanencia e maior controlo de sequencia.',
			b2g: 'O interface esta a absorver pressao de varios corredores e precisa de monitorizacao ativa.'
		},
		responseGuidance: 'Distribuir chegadas pelos corredores de alivio e manter a rotacao da berma no Museu.'
	}
];

export const MAPUTO_HOTSPOTS: HotspotCluster[] = [
	{
		id: 'hotspot-combatentes',
		name: 'Bordo de transbordo de Combatentes',
		coordinates: [-25.9461, 32.5825],
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		pressureScore: 93,
		primaryIssue: 'Excesso de transbordo e desordem na berma',
		cityImpact: 'Risco elevado de propagacao para a Baixa e para os acessos intermédios.'
	},
	{
		id: 'hotspot-machava',
		name: 'Bolsa de acesso de Machava',
		coordinates: [-25.9245, 32.5145],
		corridorIds: ['n4-matola'],
		pressureScore: 78,
		primaryIssue: 'A carga de mercadorias entra em conflito com o movimento pendular',
		cityImpact: 'Afeta a fiabilidade do fluxo vindo da Matola e o timing do despacho comercial.'
	},
	{
		id: 'hotspot-baixa',
		name: 'Pressao de berma na Baixa',
		coordinates: [-25.9668, 32.5743],
		corridorIds: ['combatentes-spine', 'vinte-quatro-julho'],
		pressureScore: 74,
		primaryIssue: 'Deslocacao de paragens e friccao no handoff',
		cityImpact: 'Reduz a previsibilidade do acesso ao centro e de percursos comerciais curtos.'
	},
	{
		id: 'hotspot-museu',
		name: 'Interface do Museu',
		coordinates: [-25.9642, 32.5959],
		corridorIds: ['vinte-quatro-julho', 'marginal', 'mao-tse-tung', 'julius-nyerere'],
		pressureScore: 69,
		primaryIssue: 'Pico de transbordos entre movimentos civicos e costeiros',
		cityImpact: 'Molda a resiliencia da rede do lado este.'
	}
];

const CONSUMER_SCENARIOS: CommuterScenario[] = [
	{
		id: 'scenario-zimpeto-baixa',
		persona: 'Profissional de escritorio',
		title: 'Deslocacao de dia util do Zimpeto para a Baixa',
		origin: 'Zimpeto',
		destination: 'Baixa',
		recurringNeed: 'Chegar antes das 08:00 sem grande incerteza no transbordo.',
		recommendedDeparture: 'Sair entre as 06:10 e as 06:35.',
		options: [
			{
				id: 'zimpeto-direct',
				title: 'Chapa direto para a Baixa',
				modeMix: 'Chapa 005',
				departureWindow: '06:10-06:35',
				estimatedTravelMinutes: 48,
				reliability: 63,
				safety: 66,
				costMzn: 25,
				corridorIds: ['av-mocambique', 'combatentes-spine'],
				recommendationLabel: 'Melhor no geral',
				summary: 'Opcao mais rapida quando se sai cedo, antes do pico de excesso em Combatentes.'
			},
			{
				id: 'zimpeto-relief',
				title: 'Transbordo por via de alivio do Museu',
				modeMix: 'Chapa 020 + transbordo curto',
				departureWindow: '06:35-07:00',
				estimatedTravelMinutes: 56,
				reliability: 71,
				safety: 72,
				costMzn: 30,
				corridorIds: ['av-mocambique', 'mao-tse-tung', 'vinte-quatro-julho'],
				recommendationLabel: 'Alternativa mais segura',
				summary: 'Um pouco mais longa, mas menos exposta a desordem de berma na Baixa.'
			}
		]
	},
	{
		id: 'scenario-matola-shift',
		persona: 'Trabalhador por turnos',
		title: 'Ligacao de turno da Matola ao centro',
		origin: 'Matola Gare',
		destination: 'Baixa / Museu',
		recurringNeed: 'Cumprir a mudanca de turno cedo com hora de chegada estavel.',
		recommendedDeparture: 'Sair antes das 05:55 sempre que possivel.',
		options: [
			{
				id: 'matola-direct',
				title: 'Percurso direto pelo corredor da Matola',
				modeMix: 'Chapa 015',
				departureWindow: '05:35-05:55',
				estimatedTravelMinutes: 44,
				reliability: 66,
				safety: 65,
				costMzn: 25,
				corridorIds: ['n4-matola', 'combatentes-spine'],
				recommendationLabel: 'Mais rapido se cedo',
				summary: 'Bom antes de coincidirem os ciclos de carga dos armazens e de embarque pendular.'
			},
			{
				id: 'matola-bus',
				title: 'Alternativa municipal expresso',
				modeMix: 'TPM-Matola',
				departureWindow: '06:00-06:25',
				estimatedTravelMinutes: 49,
				reliability: 74,
				safety: 73,
				costMzn: 30,
				corridorIds: ['n4-matola', 'vinte-quatro-julho'],
				recommendationLabel: 'Mais estavel',
				summary: 'Mais fiavel quando a pressao de carga em Machava esta a subir.'
			}
		]
	},
	{
		id: 'scenario-costa-museu',
		persona: 'Estudante pendular',
		title: 'Deslocacao da Costa do Sol para o campus do Museu',
		origin: 'Costa do Sol',
		destination: 'Museu',
		recurringNeed: 'Equilibrar rapidez, seguranca e previsibilidade de chegada para as aulas da manha.',
		recommendedDeparture: 'Sair entre as 06:45 e as 07:10.',
		options: [
			{
				id: 'costa-julius',
				title: 'Rota interior estavel',
				modeMix: 'TPM-Costa via Julius Nyerere',
				departureWindow: '06:45-07:10',
				estimatedTravelMinutes: 29,
				reliability: 79,
				safety: 81,
				costMzn: 30,
				corridorIds: ['julius-nyerere'],
				recommendationLabel: 'Mais previsivel',
				summary: 'Melhor opcao quando as condicoes costeiras estao instaveis.'
			},
			{
				id: 'costa-marginal',
				title: 'Percurso costeiro rapido',
				modeMix: 'TPM-Costa via Marginal',
				departureWindow: '06:50-07:15',
				estimatedTravelMinutes: 24,
				reliability: 67,
				safety: 73,
				costMzn: 30,
				corridorIds: ['marginal'],
				recommendationLabel: 'Mais rapido quando livre',
				summary: 'Viagem mais curta, mas mais exposta a volatilidade meteorologica e de eventos.'
			}
		]
	}
];

const BUSINESS_OPERATIONS: FleetOperation[] = [
	{
		id: 'ops-last-mile',
		name: 'Despacho de ultima milha no centro',
		sector: 'Retalho e entregas',
		vehicleCount: 22,
		activeMissions: 64,
		etaRisk: 71,
		costExposureMzn: 78000,
		corridorIds: ['n4-matola', 'combatentes-spine', 'vinte-quatro-julho'],
		primaryGoal: 'Proteger janelas de entrega no proprio dia para a Baixa e zonas civicas.',
		status: 'As vagas de despacho estao a ser faseadas em funcao da pressao central de berma.'
	},
	{
		id: 'ops-cash',
		name: 'Operacoes de seguranca de transporte de valores',
		sector: 'Seguranca e transporte de alto valor',
		vehicleCount: 8,
		activeMissions: 11,
		etaRisk: 74,
		costExposureMzn: 56000,
		corridorIds: ['marginal', 'julius-nyerere', 'mao-tse-tung'],
		primaryGoal: 'Manter deslocacoes seguras e temporizadas para transferencias urbanas de alto risco.',
		status: 'O planeamento de rotas esta a privilegiar corredores interiores enquanto a drenagem costeira e resolvida.'
	},
	{
		id: 'ops-field-service',
		name: 'Tecnicos de servico no terreno',
		sector: 'Servicos urbanos e manutencao',
		vehicleCount: 14,
		activeMissions: 29,
		etaRisk: 43,
		costExposureMzn: 28000,
		corridorIds: ['av-mocambique', 'mao-tse-tung', 'julius-nyerere'],
		primaryGoal: 'Manter equipas em movimento ao longo de janelas de servico residenciais e civicas.',
		status: 'As operacoes continuam viaveis, mas as margens da manha no sentido norte-sul estao a ser alargadas.'
	}
];

const GOVERNMENT_WORKFLOWS: GovernmentWorkflow[] = [
	{
		id: 'workflow-combatentes',
		title: 'Gestao de transbordos em Combatentes',
		owner: 'Policia de transito + equipa municipal de mobilidade',
		responseWindow: '0-20 min',
		objective: 'Reduzir a desordem na berma antes de o efeito se propagar para a Baixa e para as ligacoes intermédias.',
		nextAction: 'Desdobrar gestao de berma e redirecionar fluxos selecionados para a Mao Tse Tung.',
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		incidentIds: ['combatentes-overflow']
	},
	{
		id: 'workflow-marginal',
		title: 'Resposta de drenagem na Marginal',
		owner: 'Operacoes de drenagem e via',
		responseWindow: '20-45 min',
		objective: 'Manter o acesso costeiro aberto enquanto se preserva uma alternativa estavel na Julius Nyerere.',
		nextAction: 'Eliminar a bolsa de inundacao e publicar orientacao para alternativas interiores.',
		corridorIds: ['marginal', 'julius-nyerere'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'workflow-machava',
		title: 'Controlo de acesso misto em Machava',
		owner: 'Municipio + stakeholders industriais',
		responseWindow: 'Esta semana',
		objective: 'Separar a friccao nas portarias de carga da procura pendular de embarque.',
		nextAction: 'Pilotar janelas horarias de carga e formalizar a zona de embarque.',
		corridorIds: ['n4-matola'],
		incidentIds: ['machava-loading-friction']
	}
];

const RECOMMENDATIONS: Recommendation[] = [
	{
		id: 'rec-b2c-zimpeto-early',
		audience: 'b2c',
		priority: 'critical',
		title: 'Antecipar as saidas do Zimpeto em 20 minutos',
		summary: 'Sair antes das 06:40 evita a fase mais instavel dos transbordos em Combatentes.',
		trigger: 'Excesso de embarque na berma em Combatentes',
		actionLabel: 'Sair mais cedo',
		rationale: 'O corredor pendular direto continua viavel, mas apenas antes de a propagacao dos transbordos se tornar dominante.',
		corridorIds: ['av-mocambique', 'combatentes-spine'],
		incidentIds: ['combatentes-overflow']
	},
	{
		id: 'rec-b2c-julius-fallback',
		audience: 'b2c',
		priority: 'high',
		title: 'Preferir a Julius Nyerere a Marginal',
		summary: 'O corredor interior esta neste momento mais fiavel para viagens da zona este para o Museu.',
		trigger: 'Bolsa de inundacao na Marginal',
		actionLabel: 'Usar rota interior',
		rationale: 'A frente costeira continua aberta, mas esta a mostrar instabilidade sensivel ao tempo.',
		corridorIds: ['julius-nyerere', 'marginal'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'rec-b2c-matola-bus',
		audience: 'b2c',
		priority: 'moderate',
		title: 'Usar TPM-Matola depois das 06:00',
		summary: 'Quando a carga em Machava aumenta, o expresso municipal torna-se a opcao mais estavel.',
		trigger: 'Pressao de acesso em Machava',
		actionLabel: 'Mudar para a TPM',
		rationale: 'O servico de autocarro esta menos exposto a deslocacao dinamica de paragens junto ao acesso industrial.',
		corridorIds: ['n4-matola', 'vinte-quatro-julho'],
		incidentIds: ['machava-loading-friction']
	},
	{
		id: 'rec-b2b-dispatch-buffer',
		audience: 'b2b',
		priority: 'critical',
		title: 'Antecipar vagas de despacho para o centro antes das 06:30',
		summary: 'Protege os niveis de servico antes de os handoffs em Combatentes e na Baixa comecarem a propagar-se.',
		trigger: 'Pressao central de transbordo',
		actionLabel: 'Reordenar despacho',
		rationale: 'Pequenas perturbacoes no centro estao agora a criar perdas de ETA desproporcionadas no nucleo urbano.',
		corridorIds: ['n4-matola', 'combatentes-spine', 'vinte-quatro-julho'],
		incidentIds: ['combatentes-overflow', 'baixa-curbside-drift']
	},
	{
		id: 'rec-b2b-avoid-marginal',
		audience: 'b2b',
		priority: 'high',
		title: 'Retirar operacoes de alto valor da Marginal',
		summary: 'Use a Julius Nyerere ou rotas interiores de alivio ate a drenagem estabilizar.',
		trigger: 'Inundacao localizada',
		actionLabel: 'Desviar operacoes criticas',
		rationale: 'A bolsa de inundacao aumenta o risco temporal e a exposicao operacional de missoes sensiveis.',
		corridorIds: ['marginal', 'julius-nyerere', 'mao-tse-tung'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'rec-b2b-machava-window',
		audience: 'b2b',
		priority: 'moderate',
		title: 'Separar o acesso aos armazens dos picos pendulares',
		summary: 'A atividade nas portarias em Machava e agora o principal fator de volatilidade dos atrasos no acesso da Matola.',
		trigger: 'Friccao de carga em Machava',
		actionLabel: 'Fasear janelas de portaria',
		rationale: 'Janelas horarias de acesso reduzem a sobreposicao entre filas e movimento publico.',
		corridorIds: ['n4-matola'],
		incidentIds: ['machava-loading-friction']
	},
	{
		id: 'rec-b2g-curb-control',
		audience: 'b2g',
		priority: 'critical',
		title: 'Desdobrar ja a gestao de berma em Combatentes',
		summary: 'Este e o principal ponto de intervencao antes de o acesso central degradar ainda mais.',
		trigger: 'Excesso critico de embarque',
		actionLabel: 'Enviar equipa de terreno',
		rationale: 'O conjunto de corredores em torno de Combatentes controla a disciplina de transbordo para varios corredores alimentadores.',
		corridorIds: ['av-mocambique', 'combatentes-spine', 'mao-tse-tung'],
		incidentIds: ['combatentes-overflow']
	},
	{
		id: 'rec-b2g-drainage',
		audience: 'b2g',
		priority: 'high',
		title: 'Preposicionar equipas de drenagem e transito na Marginal',
		summary: 'Uma bolsa localizada de inundacao esta a ameacar um corredor que funciona como alternativa costeira.',
		trigger: 'Problema de drenagem',
		actionLabel: 'Ativar resposta',
		rationale: 'Uma remediacao rapida preserva tanto o acesso a orla como a resiliencia da rede.',
		corridorIds: ['marginal', 'julius-nyerere'],
		incidentIds: ['marginal-flood-pocket']
	},
	{
		id: 'rec-b2g-machava-formalize',
		audience: 'b2g',
		priority: 'moderate',
		title: 'Formalizar a zona de embarque em Machava',
		summary: 'A pressao mista entre carga e procura pendular repete-se vezes suficientes para justificar uma intervencao estruturada.',
		trigger: 'Conflitos de acesso repetidos',
		actionLabel: 'Lancar piloto',
		rationale: 'A separacao operacional aqui melhora tanto o fluxo industrial como a previsibilidade pendular.',
		corridorIds: ['n4-matola'],
		incidentIds: ['machava-loading-friction']
	}
];

export const MOVA_MOCK_DATA: MovaMockData = {
	platform: MOVA_PLATFORM,
	network: {
		corridors: MAPUTO_CORRIDORS,
		incidents: MAPUTO_INCIDENTS,
		hotspots: MAPUTO_HOTSPOTS
	},
	transit: {
		stops: MAPUTO_STOPS,
		routes: MAPUTO_TRANSIT_ROUTES
	},
	consumer: {
		scenarios: CONSUMER_SCENARIOS
	},
	business: {
		operations: BUSINESS_OPERATIONS
	},
	government: {
		snapshot: {
			controlRoomStatus: 'A monitorizar a pressao central de transbordo e bolsas de drenagem na zona costeira.',
			averageResponseMinutes: 18,
			corridorsUnderWatch: 4,
			openHotspots: 4,
			planningFocus: 'Formalizar zonas de paragem de alta friccao antes do proximo ciclo de pico.'
		},
		workflows: GOVERNMENT_WORKFLOWS,
		infrastructurePriorities: [
			'Disciplina de berma em Combatentes e zonas de embarque mais seguras',
			'Formalizacao de paragens em Machava ligada a gestao do acesso industrial',
			'Rotacao de berma e sinaletica de transbordo no interface do Museu'
		]
	},
	intelligence: {
		recommendations: RECOMMENDATIONS
	}
};

export const MAPUTO_SEGMENTS = MAPUTO_CORRIDORS;
export const MAPUTO_PLATFORM_MODEL = MOVA_MOCK_DATA.platform;

const stopsByCorridor = groupByCorridor(MOVA_MOCK_DATA.transit.stops);
const incidentsByCorridor = groupByCorridor(MOVA_MOCK_DATA.network.incidents);
const routesByCorridor = groupByCorridor(MOVA_MOCK_DATA.transit.routes);
const recommendationsByCorridor = groupByCorridor(MOVA_MOCK_DATA.intelligence.recommendations);

function groupByCorridor<T extends { corridorIds: string[] }>(items: T[]): Map<string, T[]> {
	const grouped = new Map<string, T[]>();

	for (const item of items) {
		for (const corridorId of item.corridorIds) {
			const existing = grouped.get(corridorId) ?? [];
			existing.push(item);
			grouped.set(corridorId, existing);
		}
	}

	return grouped;
}

function intersects(left: string[], right: Set<string>) {
	return left.some((value) => right.has(value));
}

function formatCurrencyCompact(value: number) {
	if (value >= 1000) {
		const compact = value / 1000;
		const digits = compact >= 100 ? 0 : 1;
		return `MZN ${compact.toFixed(digits)}k`;
	}

	return `MZN ${value}`;
}

function getVisibleCorridorIds(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): Set<string> {
	return new Set(getVisibleCorridors(data, audience).map((corridor) => corridor.id));
}

export function getDashboardForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
) {
	return (
		data.platform.dashboards.find((dashboard) => dashboard.audience === audience) ??
		data.platform.dashboards[0]
	);
}

export function getVisibleCorridors(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): MobilityCorridor[] {
	return data.network.corridors
		.filter((corridor) => corridor.targetAudiences.includes(audience))
		.sort((left, right) => getCorridorPressureScore(right, data) - getCorridorPressureScore(left, data));
}

export function getVisibleStops(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): TransitStop[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.transit.stops.filter((stop) => intersects(stop.corridorIds, visibleIds));
}

export function getVisibleIncidents(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): Incident[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.network.incidents.filter((incident) => intersects(incident.corridorIds, visibleIds));
}

export function getHotspotsForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): HotspotCluster[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.network.hotspots
		.filter((hotspot) => intersects(hotspot.corridorIds, visibleIds))
		.sort((left, right) => right.pressureScore - left.pressureScore);
}

export function getTransitRoutesForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): TransitRoute[] {
	const visibleIds = getVisibleCorridorIds(data, audience);
	return data.transit.routes.filter((route) => intersects(route.corridorIds, visibleIds));
}

export function getStopsForCorridor(corridor: MobilityCorridor, stops = stopsByCorridor): Stop[] {
	return stops.get(corridor.id) ?? [];
}

export function getIncidentsForCorridor(
	corridor: MobilityCorridor,
	incidents = incidentsByCorridor
): Incident[] {
	return incidents.get(corridor.id) ?? [];
}

export function getTransitRoutesForCorridor(
	corridor: MobilityCorridor,
	routes = routesByCorridor
): TransitRoute[] {
	return routes.get(corridor.id) ?? [];
}

export function getRecommendationsForAudience(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): Recommendation[] {
	return data.intelligence.recommendations
		.filter((recommendation) => recommendation.audience === audience)
		.sort((left, right) => priorityWeight[right.priority] - priorityWeight[left.priority]);
}

export function getRecommendationsForCorridor(
	corridor: MobilityCorridor,
	audience: Audience,
	recommendations = recommendationsByCorridor
): Recommendation[] {
	return (recommendations.get(corridor.id) ?? [])
		.filter((recommendation) => recommendation.audience === audience)
		.sort((left, right) => priorityWeight[right.priority] - priorityWeight[left.priority]);
}

export function getConsumerScenarios(data: MovaMockData = MOVA_MOCK_DATA): CommuterScenario[] {
	return data.consumer.scenarios;
}

export function getScenariosForCorridor(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): CommuterScenario[] {
	return data.consumer.scenarios.filter((scenario) =>
		scenario.options.some((option) => option.corridorIds.includes(corridor.id))
	);
}

export function getBusinessOperations(data: MovaMockData = MOVA_MOCK_DATA): FleetOperation[] {
	return data.business.operations;
}

export function getOperationsForCorridor(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): FleetOperation[] {
	return data.business.operations.filter((operation) => operation.corridorIds.includes(corridor.id));
}

export function getGovernmentWorkflows(data: MovaMockData = MOVA_MOCK_DATA): GovernmentWorkflow[] {
	return data.government.workflows;
}

export function getWorkflowsForCorridor(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): GovernmentWorkflow[] {
	return data.government.workflows.filter((workflow) => workflow.corridorIds.includes(corridor.id));
}

export function getCorridorPressureScore(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): number {
	const incidentWeight = getIncidentsForCorridor(corridor)
		.reduce((total, incident) => total + getIncidentWeight(incident.severity), 0);
	const crowdWeight = corridor.signalMix.crowdsourced * 1.3;
	const lowCoveragePenalty = (100 - corridor.metrics.stopCoverage) * 0.08;
	const reliabilityPenalty = (100 - corridor.metrics.reliability) * 0.35;
	const safetyPenalty = (100 - corridor.metrics.safetyScore) * 0.18;
	const rawScore =
		corridor.metrics.congestion * 0.42 +
		corridor.metrics.delay * 1.9 +
		crowdWeight +
		incidentWeight +
		lowCoveragePenalty +
		reliabilityPenalty +
		safetyPenalty;

	return Math.round(clamp(rawScore));
}

function getIncidentWeight(severity: IncidentSeverity) {
	if (severity === 'critical') return 10;
	if (severity === 'disruption') return 6;
	return 3;
}

export function getUrgencyFromScore(score: number): Urgency {
	if (score >= 85) return 'critical';
	if (score >= 68) return 'high';
	if (score >= 46) return 'moderate';
	return 'low';
}

export function getCorridorUrgency(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): Urgency {
	return getUrgencyFromScore(getCorridorPressureScore(corridor, data));
}

export function getAudienceKpis(
	data: MovaMockData = MOVA_MOCK_DATA,
	audience: Audience
): KeyMetric[] {
	if (audience === 'b2c') {
		const scenarios = data.consumer.scenarios;
		const optionCount = scenarios.reduce((total, scenario) => total + scenario.options.length, 0);
		const avgReliability =
			scenarios.reduce(
				(total, scenario) =>
					total +
					scenario.options.reduce((sum, option) => sum + option.reliability, 0) /
						scenario.options.length,
				0
			) / scenarios.length;

		return [
			{
				label: 'Opcoes de rota',
				value: `${optionCount}`,
				detail: 'Escolhas pendulares representadas nas deslocacoes principais do dia a dia'
			},
			{
				label: 'Linhas de transporte',
				value: `${data.transit.routes.length}`,
				detail: 'Servicos de chapa e TPM visiveis no mapa partilhado'
			},
			{
				label: 'Alertas ativos',
				value: `${getVisibleIncidents(data, audience).length}`,
				detail: 'Perturbacoes atuais que afetam a decisao de viagem'
			},
			{
				label: 'Fiabilidade media',
				value: `${Math.round(avgReliability)}%`,
				detail: 'Previsibilidade esperada nas opcoes de viagem recomendadas'
			}
		];
	}

	if (audience === 'b2b') {
		const operations = data.business.operations;
		const vehicleCount = operations.reduce((total, operation) => total + operation.vehicleCount, 0);
		const missionCount = operations.reduce((total, operation) => total + operation.activeMissions, 0);
		const atRiskCount = operations.filter((operation) => operation.etaRisk >= 60).length;
		const costExposure = operations.reduce(
			(total, operation) => total + operation.costExposureMzn,
			0
		);

		return [
			{
				label: 'Missoes ativas',
				value: `${missionCount}`,
				detail: 'Movimentos empresariais em curso representados no mock'
			},
			{
				label: 'Veiculos de frota',
				value: `${vehicleCount}`,
				detail: 'Veiculos expostos a pressao de corredor e risco temporal'
			},
			{
				label: 'Operacoes em risco',
				value: `${atRiskCount}`,
				detail: 'Operacoes com risco de ETA acima do limiar atual'
			},
			{
				label: 'Exposicao a custo',
				value: formatCurrencyCompact(costExposure),
				detail: 'Margem operacional estimada exposta ao estado atual da rede'
			}
		];
	}

	const hotspotCount = getHotspotsForAudience(data, audience).length;
	return [
		{
			label: 'Pontos criticos',
			value: `${hotspotCount}`,
			detail: 'Clusters de pressao atualmente sob vigilancia'
		},
		{
			label: 'Tempo de resposta',
			value: `${data.government.snapshot.averageResponseMinutes} min`,
			detail: 'Tempo medio de resposta operacional no estado atual do mock'
		},
		{
			label: 'Corredores vigiados',
			value: `${data.government.snapshot.corridorsUnderWatch}`,
			detail: 'Segmentos atualmente sinalizados para monitorizacao ativa'
		},
		{
			label: 'Acoes prioritarias',
			value: `${data.government.workflows.length}`,
			detail: 'Fluxos imediatos de coordenacao ou planeamento disponiveis'
		}
	];
}

export function getNetworkSignalMix(
	corridors: MobilityCorridor[] = MOVA_MOCK_DATA.network.corridors
): SignalMix {
	return corridors.reduce(
		(accumulator, corridor) => ({
			automated: accumulator.automated + corridor.signalMix.automated,
			crowdsourced: accumulator.crowdsourced + corridor.signalMix.crowdsourced,
			operator: accumulator.operator + corridor.signalMix.operator
		}),
		{ automated: 0, crowdsourced: 0, operator: 0 }
	);
}

export function getAudienceLabel(audience: Audience): string {
	if (audience === 'b2c') return 'Cidadao';
	if (audience === 'b2b') return 'Empresa';
	return 'Governo';
}

export function getUrgencyLabel(urgency: Urgency): string {
	if (urgency === 'critical') return 'Critica';
	if (urgency === 'high') return 'Alta';
	if (urgency === 'moderate') return 'Moderada';
	return 'Baixa';
}

export function getCorridorStateLabel(
	corridor: MobilityCorridor,
	data: MovaMockData = MOVA_MOCK_DATA
): string {
	const score = getCorridorPressureScore(corridor, data);
	return `Pressao ${getUrgencyLabel(getCorridorUrgency(corridor, data)).toLowerCase()} · ${score}/100`;
}

export function getCorridorDetailLabel(corridor: MobilityCorridor): string {
	return `${corridor.metrics.travelTimeMinutes} min de viagem tipica · ${corridor.metrics.liveVehicles} sondas ativas · ${getIncidentsForCorridor(corridor).length} incidentes`;
}

export function getCorridorSignalLabel(corridor: MobilityCorridor): string {
	return `${corridor.signalMix.automated} automaticas · ${corridor.signalMix.crowdsourced} da comunidade · ${corridor.signalMix.operator} operacionais`;
}

export function getConfidenceLabel(corridor: MobilityCorridor): string {
	return `${corridor.dataQuality.confidence}% de confianca · atualizacao ha ${corridor.dataQuality.freshnessMinutes} min`;
}

export function getStopStatusLabel(status: StopStatus): string {
	if (status === 'interchange') return 'Interface';
	if (status === 'dynamic') return 'Paragem dinamica';
	return 'Paragem confirmada';
}

export function getIncidentSeverityLabel(severity: IncidentSeverity): string {
	if (severity === 'critical') return 'Incidente critico';
	if (severity === 'disruption') return 'Perturbacao';
	return 'Aviso';
}

export function getIncidentCategoryLabel(category: IncidentCategory): string {
	if (category === 'boarding') return 'Pressao de embarque';
	if (category === 'flooding') return 'Inundacao';
	if (category === 'safety') return 'Seguranca';
	if (category === 'access') return 'Conflito de acesso';
	return 'Congestionamento';
}

export function getSignalSourceLabel(source: SignalSource): string {
	if (source === 'crowdsourced') return 'Sinal da comunidade';
	if (source === 'operator') return 'Verificacao operacional';
	return 'Sonda automatica';
}

export function getTransitModeLabel(mode: TransitMode): string {
	if (mode === 'bus') return 'Autocarro TPM';
	return 'Chapa';
}
