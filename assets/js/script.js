$(function () {
  // ── Helpers ────────────────────────────────────────────────────────────────
  // Normaliza string: minúsculas, sem acento e trim
  const norm = (s) =>
    (s ?? "")
      .toString()
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  // Pega o primeiro candidato não vazio/indefinido
  const pick = (...cands) => {
    for (const v of cands) {
      if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
    }
    return "—";
  };

  // ── Mapa ──────────────────────────────────────────────────────────────────
  const map = L.map("map").setView([-7.12, -34.88], 8);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  const greenIcon = new L.Icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -28],
  });

  const redIcon = new L.Icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -28],
  });

  // ── Dados via Proxy (contorna CORS) ───────────────────────────────────────
  $.ajax({
    url: "proxy.php",
    method: "GET",
    dataType: "json",
  })
    .done(function (data) {
      $("#loading").addClass("d-none");

      const municipios = Array.isArray(data) ? data : data.municipios || [];
      const bounds = L.latLngBounds([]);

      municipios.forEach((municipio) => {
        const trechos = municipio.trechos || [];
        trechos.forEach((trecho) => {
          const lat = Number(trecho.latitude);
          const lng = Number(trecho.longitude);
          if (!isFinite(lat) || !isFinite(lng)) return;

          // Classificação: tenta várias chaves
          const clsRaw =
            trecho.classificacao ??
            trecho["classificação"] ??
            trecho.classificacaoBalneabilidade ??
            trecho.classificacao_balneabilidade ??
            trecho.situacao ??
            trecho.status ??
            "";
          const cls = norm(clsRaw);

          // Cor do ícone (prioriza "impropria")
          let icon = redIcon;
          if (cls.includes("impropria")) {
            icon = redIcon;
          } else if (cls.includes("propria")) {
            icon = greenIcon;
          }

          // Campos robustos p/ popup
          const nomeMun = pick(
            municipio.nome,
            municipio.municipio,
            municipio.nomeMunicipio,
            municipio.nome_municipio,
            municipio.cidade,
            municipio.descricao
          );

          const nomeTrecho = pick(
            trecho.nome,
            trecho.trecho,
            trecho.nome_trecho,
            trecho.descricao,
            trecho.descricao_trecho,
            trecho.praia,
            trecho.ponto,
            trecho.local,
            trecho.localidade
          );

          const estacao = pick(
            trecho.estacao,
            trecho["estação"],
            trecho.nome_estacao,
            trecho.estacao_nome,
            trecho.estacaoDescricao,
            trecho.pontoColeta,
            trecho.ponto_coleta,
            trecho.ponto
          );

          console.debug(
            `[Balneabilidade] ${nomeMun} / ${nomeTrecho} | class="${clsRaw}" -> icon=${
              icon === greenIcon ? "green" : "red"
            }`
          );

          const marker = L.marker([lat, lng], { icon }).addTo(map);

          marker.bindPopup(
            `<strong>Município:</strong> ${nomeMun}<br>
             <strong>Trecho:</strong> ${nomeTrecho}<br>
             <strong>Estação:</strong> ${estacao}<br>
             <strong>Classificação:</strong> ${clsRaw || "—"}<br>
             <a href="https://maps.google.com/?q=${lat},${lng}" target="_blank" rel="noopener noreferrer">
               Abrir no Google Maps
             </a>`
          );

          bounds.extend([lat, lng]);
        });
      });

      if (bounds.isValid()) map.fitBounds(bounds, { padding: [20, 20] });
    })
    .fail(function (xhr) {
      $("#loading").addClass("d-none");
      $("#alert")
        .removeClass("d-none")
        .text(
          "Erro ao carregar os dados. Tente novamente." +
            (xhr.responseJSON?.error ? ` Detalhe: ${xhr.responseJSON.error}` : "")
        );
    });
});
