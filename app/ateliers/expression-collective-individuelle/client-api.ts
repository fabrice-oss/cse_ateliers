export class ApiError extends Error {constructor(message:string,public status:number){super(message);}}
export async function api<T>(url:string,body?:unknown,token?:string):Promise<T>{
  const response=await fetch(`/api/expression/${url}`,{method:body?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json();if(!response.ok)throw new ApiError(data.error||'Service indisponible.',response.status);return data;
}
export const message=(error:unknown)=>error instanceof Error?error.message:'Connexion interrompue. Réessayez.';
