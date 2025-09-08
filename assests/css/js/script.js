$(function () {
  const $mapLoading = $("#mapLoading");
  const toastError = new bootstrap.Toast(document.getElementById("toastError"), { delay: 6000 });
  const setLoading = (on) => $mapLoading.toggleClass("d-none", !on);
  const showError = (msg) => {
    $("#toastErrorMsg").text(msg || "Erro ao carregar os dados.");
    toastError.show();
  };

  const map = L.map("map").setView([-7.12, -34.88], 8);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(map);

  const greenIcon = new L.Icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
    iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -28],
  });
  const redIcon = new L.Icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
    iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -28],
  });

  function fetchData() {
    setLoading(true);

    $.ajax({
      url: "https://homolog.sigma.pb.gov.br/sislia/api/v1/balneabilidade/municipios-com-trechos",
      method: "GET",
      dataType: "json",
      timeout: 25000
    })
      .done(function (data) {
        const municipios = Array.isArray(data) ? data : data.municipios || [];
        const bounds = L.latLngBounds([]);

        municipios.forEach((m) => {
          (m.trechos || []).forEach((t) => {
            const lat = Number(t.latitude), lng = Number(t.longitude);
            if (!isFinite(lat) || !isFinite(lng)) return;

            const cls = (t.classificacao || t.situacao || "").toLowerCase();
            const isPropria = cls.includes("propria") && !cls.includes("impropria");
            const icon = isPropria ? greenIcon : redIcon;

            L.marker([lat, lng], { icon }).bindPopup(
              `<strong>Município:</strong> ${m.nome || "—"}<br>
               <strong>Trecho:</strong> ${t.trecho || "—"}<br>
               <strong>Estação:</strong> ${t.estacao || "—"}<br>
               <strong>Classificação:</strong> ${t.classificacao || "—"}<br>
               <a href="https://maps.google.com/?q=${lat},${lng}" target="_blank">Abrir no Google Maps</a>`
            ).addTo(map);

            bounds.extend([lat, lng]);
          });
        });

        if (bounds.isValid()) map.fitBounds(bounds, { padding: [20, 20] });
      })
      .fail(function (xhr) {
        showError("Não foi possível carregar os dados.");
      })
      .always(function () {
        setLoading(false);
      });
  }

  fetchData();
});
