import { TRANSACTION_TYPES, CATEGORIES } from '../constants/types';
import { AI_API_URL, AI_API_KEY } from '../config.js'; 


const CATEGORY_LABELS = CATEGORIES.map(c => c.id);
const nlpService = {
  categoryKeywords: {
    food: [
      'comida', 'almoço', 'café', 'pizza', 'restaurante', 'padaria', 'mercado',
      'supermarket', 'food', 'lanche', 'delivery'
    ],
    transport: [
      'ônibus', 'taxi', 'uber', 'carro', 'gasolina', 'estacionamento',
      'transporte', 'combustível', 'metro', 'trem'
    ],
    health: ['farmácia', 'médico', 'consulta', 'hospital', 'saúde', 'medicina', 'health', 'plano'],
    entertainment: ['cinema', 'jogo', 'diversão', 'show', 'netflix', 'spotify', 'game', 'series', 'ingresso'],
    utilities: ['água', 'luz', 'gás', 'internet', 'telefone', 'conta', 'utilities'],
    savings: ['poupança', 'poupar', 'aplicação', 'investimento', 'savings'],
    salary: ['salário', 'paga', 'recebimento', 'pagamento', 'income', 'salary'],
    freelance: ['freelance', 'gig', 'trabalho', 'projeto', 'consultoria'],
    investment: ['investimento', 'investir', 'ações', 'fundo'],
    other: ['outro', 'diversos', 'geral', 'cash'],
  },

  
  typeKeywords: {
    [TRANSACTION_TYPES.INCOME]: [
      'salário', 'recebi', 'ganhei', 'renda', 'pagamento', 'depósito', 'income', 'paga'
    ],
    [TRANSACTION_TYPES.EXPENSE]: [
      'gastei', 'paguei', 'despesa', 'compra', 'saque', 'retirada', 'expense', 'comprou'
    ],
  },

  
  parseInput(text) {
    let lowerText = text.toLowerCase();
    const result = { success: false, data: null, error: 'Não foi possível interpretar a transação.' };

    
    
    const amountRegex = /([0-9]+(?:[.,][0-9]+)*)/;
    const amountMatch = lowerText.match(amountRegex);

    let amount = 0;
    if (amountMatch) {
      let rawAmount = amountMatch[1];

      
      
      if (rawAmount.includes(',')) {
        rawAmount = rawAmount.replace(/\./g, '').replace(/,/g, '.');
      } else if (rawAmount.includes('.')) {
        const parts = rawAmount.split('.');
        const last = parts[parts.length - 1];
        if (last.length === 3) {
          rawAmount = rawAmount.replace(/\./g, '');
        } else {
          rawAmount = rawAmount.replace(/\./g, '.');
        }
      }

      amount = parseFloat(rawAmount);

      text = text.replace(amountMatch[0], '').trim();
      lowerText = lowerText.replace(amountMatch[0], '').trim();
    }

    if (amount <= 0 || isNaN(amount)) {
      result.error = 'Não foi possível encontrar um valor monetário válido na entrada.';
      return result;
    }

    let type = TRANSACTION_TYPES.EXPENSE;
    
    const incomeKeywords = this.typeKeywords[TRANSACTION_TYPES.INCOME];
    if (incomeKeywords.some(keyword => lowerText.includes(keyword))) {
      type = TRANSACTION_TYPES.INCOME;
    }
    
    const expenseKeywords = this.typeKeywords[TRANSACTION_TYPES.EXPENSE];
    if (type === TRANSACTION_TYPES.INCOME && expenseKeywords.some(keyword => lowerText.includes(keyword))) {
        type = TRANSACTION_TYPES.EXPENSE; 
    }

    let category = 'other'; 
    
    
    for (const catId in this.categoryKeywords) {
      if (this.categoryKeywords.hasOwnProperty(catId)) {
        const keywords = this.categoryKeywords[catId];
        if (keywords.some(keyword => lowerText.includes(keyword))) {
          category = catId;
          break; 
        }
      }
    }

    
    if (category === 'salary') {
      type = TRANSACTION_TYPES.INCOME;
    }
    
    
    let titleText = text || '';
    if (category && category !== 'other') {
      const catMeta = CATEGORIES.find((c) => c.id === category);
      if (catMeta && catMeta.name) titleText = catMeta.name;
    } else {
      
      titleText = titleText.replace(/\b(recebi|paguei|gastei|de|do|da|hoje|ontem)\b/gi, '').trim();
      if (!titleText) titleText = 'Transação';
    }

    
    return {
      success: true,
      data: {
        id: Date.now().toString(),
        title: titleText, 
        amount,
        type,
        category,
        date: new Date().toISOString(),
        description: `Texto: ${text}`,
      },
    };
  },

  
  async parseWithAI(text) {

    const localResult = this.parseInput(text);

    if (!localResult.success) {
        return localResult;
    }
    const API_URL = 'h';
    const API_KEY = 'h';
    

    
    if (!API_URL || !API_KEY || API_KEY.startsWith('hf_')) {
      console.warn("Chave ou URL da API de AI não configurada corretamente. Usando fallback local.");
      return this.parseInput(text);
    }

    try {
      
      const response = await fetch('https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_API_KEY}`, 
        },
        
        
        body: JSON.stringify({
            
            inputs: `Analise a transação "${text}" e retorne um objeto JSON com { title: string, amount: number, type: 'income'|'expense', category: string }`,
            
            parameters: { return_full_text: false, max_new_tokens: 100 }
        }),
      });

      
      if (!response.ok) {
        console.error('Erro HTTP na API de AI:', response.status, await response.text());
        return this.parseInput(text);
      }

      const rawResult = await response.json();
      
      const classifiedLabel = rawResult.labels?.[0];
      
      let aiOutput = rawResult[0]?.generated_text || ''; 
      
      if (classifiedLabel && CATEGORY_LABELS.includes(classifiedLabel)) {
        console.log(`AI classificou como categoria: ${classifiedLabel}`);
        
        return {
          ...localResult,
          data: {
            ...localResult.data,
            category: classifiedLabel,
            description: `Texto: ${text} | AI: ${classifiedLabel}`,
          },
        };
      }

      console.warn("AI não retornou dados de categoria válidos. Usando categoria do fallback local.");
      return localResult;

    } catch (error) {
      console.error('Erro ao conectar com a API de AI:', error);
      return localResult;
    }
  },

  
};

export default nlpService;