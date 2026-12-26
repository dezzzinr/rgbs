const shipmentFormBeforePendingDetails = shipmentForm;
shipmentForm = function (shipment = null) {
  shipmentFormBeforePendingDetails(shipment);
  const form = $("shipmentForm");
  if (!form) return;
  const initialStatus = $("initialStatus");
  const requiredFreightFields = [
    "origin",
    "origin_country",
    "destination",
    "destination_country",
    "weight",
    "mode",
  ];
  const syncRequiredFields = () => {
    const awaitingDetails =
      (initialStatus?.value || shipment?.status) ===
      "awaiting_delivery_details";
    for (const name of requiredFreightFields) {
      const field = form.elements.namedItem(name);
      if (field) field.required = !awaitingDetails;
    }
    const recipientEmail = form.elements.namedItem("recipient_email");
    if (recipientEmail) recipientEmail.required = awaitingDetails;
  };
  initialStatus?.addEventListener("change", syncRequiredFields);
  syncRequiredFields();
};
