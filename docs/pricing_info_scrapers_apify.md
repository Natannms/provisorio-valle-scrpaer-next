# Exemplo de extração de pricingInfo

```javaScript
   const {defaultDatasetId, pricingInfo } = await client.actor(actor.id).call(scraperConfig);
        const { items } = await client.dataset(defaultDatasetId).listItems();
        
        console.log(" ================ ITEMS ENCONTRADOS \n ==================")
        console.log(items) // itens , resultado da busca
        console.log(" ================ Pricing INFO \n ==================")
        console.log(pricingInfo) // informação de preço da chamada de api
```