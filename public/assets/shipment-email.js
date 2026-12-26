const shipmentEmailTemplates = {
  update: {
    name: "Shipment update",
    subject: "Update about your Relay shipment {{tracking_id}}",
    message:
      "Hello {{recipient}},\n\nHere’s a quick update about your shipment {{tracking_id}}. Its current status is {{status}}.\n\nUse the tracking button below to view the latest shipment details.\n\nRegards,\nRelay Shipping",
  },
  booked: {
    name: "Shipment confirmation",
    subject: "Your Relay shipment {{tracking_id}} is booked",
    message:
      "Hello {{recipient}},\n\nYour shipment {{tracking_id}} has been registered with Relay. It is moving from {{origin}} to {{destination}}.\n\nYou can follow its progress using the tracking button below.\n\nRegards,\nRelay Shipping",
  },
  transit: {
    name: "In transit update",
    subject: "Your Relay shipment {{tracking_id}} is in transit",
    message:
      "Hello {{recipient}},\n\nYour shipment {{tracking_id}} is on its way from {{origin}} to {{destination}}.\n\nUse the tracking button below to follow its latest progress.\n\nRegards,\nRelay Shipping",
  },
  delay: {
    name: "Delivery delay",
    subject: "An update about the timing of shipment {{tracking_id}}",
    message:
      "Hello {{recipient}},\n\nYour shipment {{tracking_id}} is taking longer than expected. Our operations team is reviewing its progress and will share more information when it is available.\n\nWe appreciate your patience. You can check the latest published details using the tracking button below.\n\nRegards,\nRelay Shipping",
  },
  delivered: {
    name: "Delivery confirmation",
    subject: "Delivery update for shipment {{tracking_id}}",
    message:
      "Hello {{recipient}},\n\nThe latest status for your shipment {{tracking_id}} is {{status}}.\n\nIf you need help with the delivery, please contact Relay and include your tracking number.\n\nRegards,\nRelay Shipping",
  },
  custom: { name: "Custom message", subject: "", message: "" },
};

function fillShipmentEmailTemplate(template, shipment) {
  const values = {
    recipient: shipment.recipient || "Customer",
    tracking_id: shipment.id,
    origin: [shipment.origin, shipment.origin_country].filter(Boolean).join(", "),
    destination: [shipment.destination, shipment.destination_country]
      .filter(Boolean)
      .join(", "),
    status: label(shipment.status),
    estimated_delivery: shipment.estimated_delivery || "not set",
  };
  const fill = (value) =>
    value.replace(/\{\{([a-z_]+)\}\}/gi, (_, key) => values[key] || "");
  return {
    subject: fill(template.subject),
    message: fill(template.message),
  };
}

async function customerEmailForm(s) {
  let savedTemplates;
  try {
    savedTemplates = await api("/email-templates");
  } catch (error) {
    toast("Saved email templates are unavailable. " + error.message);
    return;
  }
  const initial = fillShipmentEmailTemplate(shipmentEmailTemplates.update, s);
  const savedOptions = savedTemplates
    .map(
      (template) =>
        `<option value="saved:${esc(template.id)}">${esc(template.name)}</option>`,
    )
    .join("");
  modal(`<h2><span data-relay-ui>Send an email</span></h2><p>Write directly to the shipment recipient from Relay.</p><form id="customerEmailForm"><label for="customerEmailTo">To</label><input data-relay-attributes id="customerEmailTo" name="recipient_email" type="email" maxlength="254" required value="${esc(s.recipient_email || "")}"><label for="shipmentEmailTemplate">Message template</label><select id="shipmentEmailTemplate" name="template"><optgroup label="Relay templates">${Object.entries(shipmentEmailTemplates).map(([key,template])=>`<option value="${key}" ${key==="update"?"selected":""}>${esc(template.name)}</option>`).join("")}</optgroup>${savedOptions?`<optgroup label="Saved templates" id="savedEmailTemplateOptions">${savedOptions}</optgroup>`:'<optgroup label="Saved templates" id="savedEmailTemplateOptions"><option disabled>No saved templates yet</option></optgroup>'}</select><button class="link" type="button" id="removeEmailTemplate" hidden>Remove selected template</button><p class="setup-note" style="margin-top:5px!important">Choose a starting point; you can edit the subject and message before sending.</p><label for="customerEmailSubject">Subject</label><input data-relay-attributes id="customerEmailSubject" name="subject" maxlength="180" required value="${esc(initial.subject)}"><label for="customerEmailMessage">Message</label><textarea data-relay-attributes id="customerEmailMessage" name="message" maxlength="5000" rows="8" required placeholder="Write your message to the customer…">${esc(initial.message)}</textarea><button class="link" type="button" id="showSaveTemplate">Save current message as a reusable template</button><div id="saveTemplatePanel" hidden><label for="saveTemplateName">Template name</label><input data-relay-attributes id="saveTemplateName" maxlength="80" placeholder="e.g. Delivery details needed"><p class="setup-note">Available placeholders: {{recipient}}, {{tracking_id}}, {{origin}}, {{destination}}, {{status}}, {{estimated_delivery}}. Add them to your message before saving to personalize it for each shipment.</p><div class="actions"><button class="btn" type="button" id="cancelSaveTemplate">Cancel</button><button class="btn" type="button" id="confirmSaveTemplate">Save template</button></div></div><div class="pay-toggle"><input data-relay-attributes id="emailIncludeTracking" name="include_tracking_link" type="checkbox" checked><label for="emailIncludeTracking">Include the private tracking link<small>Anyone with this link can view shipment progress. Share it only with the intended recipient.</small></label></div><div id="formError" class="form-error" role="alert"></div><div class="actions"><button class="btn" type="button" onclick="details('${s.id}')">Back</button><button class="btn primary" id="sendCustomerEmail">Send email</button></div></form>`);
  const templateSelect = $("shipmentEmailTemplate");
  const removeTemplate = $("removeEmailTemplate");
  templateSelect.onchange = (event) => {
    const selectedValue = event.target.value;
    const template = selectedValue.startsWith("saved:")
      ? savedTemplates.find((item) => item.id === selectedValue.slice(6))
      : shipmentEmailTemplates[selectedValue];
    if (!template) return;
    const filled = fillShipmentEmailTemplate(template, s);
    $("customerEmailSubject").value = filled.subject;
    $("customerEmailMessage").value = filled.message;
    removeTemplate.hidden = !selectedValue.startsWith("saved:");
  };
  removeTemplate.onclick = async () => {
    const selectedValue = templateSelect.value;
    if (!selectedValue.startsWith("saved:")) return;
    const template = savedTemplates.find(
      (item) => item.id === selectedValue.slice(6),
    );
    if (!template || !confirm(`Remove the “${template.name}” email template?`))
      return;
    try {
      await api("/email-templates/" + encodeURIComponent(template.id), {
        method: "DELETE",
      });
      savedTemplates = savedTemplates.filter((item) => item.id !== template.id);
      templateSelect.querySelector(`option[value="saved:${template.id}"]`)?.remove();
      templateSelect.value = "update";
      removeTemplate.hidden = true;
      toast("Email template removed.");
    } catch (error) {
      $("formError").textContent = error.message;
    }
  };
  $("showSaveTemplate").onclick = () => {
    $("saveTemplatePanel").hidden = false;
    $("saveTemplateName").focus();
  };
  $("cancelSaveTemplate").onclick = () => {
    $("saveTemplatePanel").hidden = true;
    $("saveTemplateName").value = "";
  };
  $("confirmSaveTemplate").onclick = async () => {
    const button = $("confirmSaveTemplate");
    button.disabled = true;
    try {
      const saved = await post("/email-templates", {
        name: $("saveTemplateName").value,
        subject: $("customerEmailSubject").value,
        message: $("customerEmailMessage").value,
      });
      savedTemplates.push(saved);
      let group = $("savedEmailTemplateOptions");
      if (group.children.length === 1 && group.firstElementChild.disabled)
        group.replaceChildren();
      const option = document.createElement("option");
      option.value = "saved:" + saved.id;
      option.textContent = saved.name;
      group.append(option);
      templateSelect.value = option.value;
      removeTemplate.hidden = false;
      $("saveTemplatePanel").hidden = true;
      $("saveTemplateName").value = "";
      toast("Email template saved for the admin team.");
    } catch (error) {
      $("formError").textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
  $("customerEmailForm").onsubmit = async (event) => {
    event.preventDefault();
    const button = $("sendCustomerEmail");
    button.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(event.target));
      data.include_tracking_link = $("emailIncludeTracking").checked;
      const result = await post(
        "/shipments/" + encodeURIComponent(s.id) + "/email",
        data,
      );
      if (result?.email_notification?.status !== "sent")
        throw Error(
          result?.email_notification?.status === "skipped"
            ? "Email service is not configured."
            : "Email could not be sent. Check the email settings and try again.",
        );
      closeModal();
      toast("Email sent to " + data.recipient_email + ".");
      await details(s.id);
    } catch (error) {
      $("formError").textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
}

const shipmentEmailActionsObserver = new MutationObserver(() => {
  const detailModal = document.querySelector(".modal.shipment-details-modal");
  const actions = detailModal?.querySelector(".shipment-detail-actions");
  if (!actions || actions.querySelector("#emailShipment")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.id = "emailShipment";
  button.className = "btn";
  button.textContent = "Send email";
  button.disabled = demo;
  button.title = demo ? "Email sending is unavailable in demo mode" : "";
  button.onclick = async () => {
    const shipmentId = detailModal.querySelector("h2")?.textContent?.trim();
    try {
      const shipment =
        shipments.find((item) => item.id === shipmentId) ||
        (await api("/shipments/" + encodeURIComponent(shipmentId)));
      if (!shipment) throw Error("Shipment details are unavailable.");
      await customerEmailForm(shipment);
    } catch (error) {
      toast(error.message);
    }
  };
  actions.insertBefore(button, $("addMilestone"));
});
shipmentEmailActionsObserver.observe(document.body, {
  childList: true,
  subtree: true,
});
