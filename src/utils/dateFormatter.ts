import { Timestamp } from "firebase/firestore";

/**
 * Formata uma data para exibição em português brasileiro
 * Aceita: Timestamp do Firestore, number (timestamp em ms), string (ISO), Date
 */
export function formatDate(dateVal: any): string {
  if (!dateVal) return "—";

  try {
    let date: Date;

    // Se for Timestamp do Firestore
    if (dateVal?.toDate && typeof dateVal.toDate === 'function') {
      date = dateVal.toDate();
    }
    // Se for string que parece ser um número (timestamp)
    else if (typeof dateVal === 'string' && /^\d+$/.test(dateVal)) {
      const timestamp = parseInt(dateVal, 10);
      date = new Date(timestamp);
    }
    // Se for número (timestamp em milissegundos)
    else if (typeof dateVal === 'number') {
      date = new Date(dateVal);
    }
    // Se for string (ISO ou outro formato)
    else if (typeof dateVal === 'string') {
      date = new Date(dateVal);
    }
    // Se já for Date
    else if (dateVal instanceof Date) {
      date = dateVal;
    }
    // Caso contrário, tenta converter
    else {
      date = new Date(dateVal);
    }

    // Verifica se a data é válida
    if (isNaN(date.getTime())) {
      return "—";
    }

    // Formata em português brasileiro
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    console.error('Erro ao formatar data:', error, dateVal);
    return "—";
  }
}

