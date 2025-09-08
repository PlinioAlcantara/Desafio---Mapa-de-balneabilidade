# 🌊 Mapa de Balneabilidade - PB

Projeto do desafio técnico (Front-end com **Bootstrap + jQuery + CSS**).  
A aplicação exibe em um mapa interativo (Leaflet + OpenStreetMap) os trechos **próprios** e **impróprios** para banho.

## 🚀 Tecnologias
- jQuery
- Bootstrap 5
- Leaflet + OpenStreetMap
- PHP (proxy para contornar CORS)

## 📂 Estrutura
```
balneabilidade-mapa/
├─ index.html              # Página principal
├─ proxy.php               # Proxy em PHP para evitar CORS
├─ /assets/
│  ├─ css/
│  │  └─ style.css         # Ajustes de estilo
│  └─ js/
│     └─ script.js         # Lógica com jQuery
└─ README.md
```

## ▶️ Como rodar (Windows/PowerShell)
1. Instale o PHP (se ainda não tiver).
2. No terminal, dentro da pasta do projeto:
   ```powershell
   php -S localhost:8080
   ```
3. Abra no navegador:
   ```
   http://localhost:8080
   ```

## 🔗 API usada
https://homolog.sigma.pb.gov.br/sislia/api/v1/balneabilidade/municipios-com-trechos
