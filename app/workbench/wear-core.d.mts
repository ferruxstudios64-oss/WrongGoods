export type WearInfo={profiles:string[];wronggoods:boolean;asset:string|null;series:string|null;pack:string|null;default:number|null;meshCount:number};
export type WearOutput={bytes:Uint8Array<ArrayBuffer>;finish:string;changedPrimitives:number;materialCount:number};
export function inspect(input:ArrayBuffer|Uint8Array):WearInfo;
export function exportVariant(input:ArrayBuffer|Uint8Array,selected:number):WearOutput;
export function verifyWrongGoodsModel(input:ArrayBuffer|Uint8Array<ArrayBuffer>):Promise<WearInfo>;
