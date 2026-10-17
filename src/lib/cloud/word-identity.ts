import {normalizedTerm} from '@/lib/reading/blocks';
/** New words share an identity across offline devices; existing/imported IDs never change. */
export async function newWordId(word:string){const term=normalizedTerm(word);if(!term)throw Error('Từ cần lưu không được để trống.');const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`coach-word-v1:${term}`));return `word-${Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}`}
