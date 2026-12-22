export default function sitemap(){
  return ['','/store','/store/trade-units','/store/depot-signs','/field-notes','/updates','/workbench','/about','/licence','/terms','/refunds','/privacy','/contact'].map(path=>({url:`https://wronggoods.com${path}`}));
}