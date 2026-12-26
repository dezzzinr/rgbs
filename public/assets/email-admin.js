let emailAdminLoadId = 0;

function emailTemplateEditor(template = null) {
  const item = template || { name: "", subject: "", message: "" };
  modal(`<h2>${template ? "Edit email template" : "Add email template"}</h2><p>Saved templates are shared with the admin team and can use shipment placeholders.</p><form id="emailTemplateEditor"><label for="emailTemplateName">Template name</label><input data-relay-attributes id="emailTemplateName" name="name" maxlength="80" required value="${esc(item.name)}"><label for="emailTemplateSubject">Subject</label><input data-relay-attributes id="emailTemplateSubject" name="subject" maxlength="180" required value="${esc(item.subject)}"><label for="emailTemplateMessage">Message</label><textarea data-relay-attributes id="emailTemplateMessage" name="message" maxlength="5000" rows="9" required>${esc(item.message)}</textarea><p class="setup-note">Placeholders: {{recipient}}, {{tracking_id}}, {{origin}}, {{destination}}, {{status}}, {{estimated_delivery}}</p><div id="formError" class="form-error" role="alert"></div><div class="actions"><button class="btn" type="button" onclick="closeModal()">Cancel</button><button class="btn primary" id="saveEmailTemplate">${template ? "Save changes" : "Add template"}</button></div></form>`);
  $("emailTemplateEditor").onsubmit = async (event) => {
    event.preventDefault();
    const button = $("saveEmailTemplate");
    button.disabled = true;
    const data = Object.fromEntries(new FormData(event.target));
    try {
      await api(
        template
          ? "/email-templates/" + encodeURIComponent(template.id)
          : "/email-templates",
        {
          method: template ? "PUT" : "POST",
          body: JSON.stringify(data),
        },
      );
      closeModal();
      toast(template ? "Email template updated." : "Email template added.");
      await loadEmailAdmin();
    } catch (error) {
      $("formError").textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
}

async function loadEmailAdmin() {
  const root = $("emailAdminContent");
  if (!root) return;
  const loadId = ++emailAdminLoadId;
  if (demo) {
    root.innerHTML =
      '<div class="email-admin-empty">Email templates and service settings are available in the connected admin workspace. Demo mode does not save shared templates or send email.</div>';
    return;
  }
  root.innerHTML = '<div class="email-admin-loading">Loading email templates and settings…</div>';
  try {
    const [templates, settings] = await Promise.all([
      api("/email-templates"),
      api("/email-settings"),
    ]);
    if (loadId !== emailAdminLoadId || view !== "email") return;
    root.innerHTML = `<section class="email-admin-settings"><div class="email-admin-section-heading"><div><span class="email-admin-eyebrow">DELIVERY SERVICE</span><h2>Email settings</h2><p>Provider credentials stay on the server and are never shown here.</p></div><span class="email-admin-state ${settings.configured ? "ready" : "needs-setup"}">${settings.configured ? "Configured" : "Needs setup"}</span></div><div class="email-settings-grid"><div class="email-setting"><small>Provider</small><strong>${esc(settings.provider)}</strong></div><div class="email-setting"><small>API key</small><strong>${settings.api_key_configured ? "Configured · hidden" : "Not configured"}</strong></div><div class="email-setting"><small>Sender</small><strong>${esc(settings.sender || "Not configured")}</strong></div><div class="email-setting"><small>Tracking link base</small><strong>${esc(settings.public_url || "Current app address")}</strong></div></div><p class="email-admin-config-note">To change provider credentials, sender, or the public link address, update <code>RELAY_RESEND_API_KEY</code>, <code>RELAY_EMAIL_FROM</code>, or <code>RELAY_PUBLIC_URL</code> in the server environment and restart the app.</p></section><section class="email-admin-templates"><div class="email-admin-section-heading"><div><span class="email-admin-eyebrow">REUSABLE MESSAGES</span><h2>Email templates</h2><p>Saved templates are shared across admins and appear in the shipment email composer.</p></div><button class="btn primary" type="button" id="addEmailTemplate">＋ Add template</button></div><div class="email-template-grid">${templates.map((template) => `<article class="email-template-card"><div class="email-template-card-head"><h3>${esc(template.name)}</h3><span>${new Date(template.updated_at).toLocaleDateString()}</span></div><div class="email-template-subject">${esc(template.subject)}</div><p>${esc(template.message)}</p><div class="email-template-actions"><button class="btn" type="button" data-edit-email-template="${esc(template.id)}">Edit</button><button class="link" type="button" data-delete-email-template="${esc(template.id)}">Remove</button></div></article>`).join("") || '<div class="email-admin-empty">No saved templates yet. Add one here or save a message from the shipment email composer.</div>'}</div></section>`;
    $("addEmailTemplate").onclick = () => emailTemplateEditor();
    root.querySelectorAll("[data-edit-email-template]").forEach((button) => {
      button.onclick = () =>
        emailTemplateEditor(
          templates.find((item) => item.id === button.dataset.editEmailTemplate),
        );
    });
    root.querySelectorAll("[data-delete-email-template]").forEach((button) => {
      button.onclick = async () => {
        const template = templates.find(
          (item) => item.id === button.dataset.deleteEmailTemplate,
        );
        if (!template || !confirm(`Remove the “${template.name}” email template?`))
          return;
        button.disabled = true;
        try {
          await api("/email-templates/" + encodeURIComponent(template.id), {
            method: "DELETE",
          });
          toast("Email template removed.");
          await loadEmailAdmin();
        } catch (error) {
          toast(error.message);
        } finally {
          button.disabled = false;
        }
      };
    });
  } catch (error) {
    if (loadId !== emailAdminLoadId) return;
    root.innerHTML = `<div class="email-admin-error" role="alert">Email settings could not be loaded. ${esc(error.message)}</div>`;
  }
}

function applyEmailAdminView() {
  const isPublic = view === "tracking" || (!user && !demo);
  const active = view === "email" && !isPublic;
  for (const id of ["stats", "opsQueue", "middle", "shipmentSection", "environmentNotice"]) {
    const element = $(id);
    if (element) element.classList.toggle("hidden", active || (isPublic && id !== "environmentNotice"));
  }
  $("emailManagementSection")?.classList.toggle("hidden", !active);
  $("newShipmentBtn")?.classList.toggle("hidden", active || isPublic);
  $("title").textContent = active
    ? "Email templates & settings"
    : view === "shipments"
      ? "Global shipments"
      : "Global shipping overview";
  $("subtitle").textContent = active
    ? "Manage reusable customer messages and email delivery settings."
    : "Global shipments. One clear view. Every step of the way.";
  $("crumb").textContent = active
    ? "Email"
    : view === "shipments"
      ? "Shipments"
      : "Overview";
}

const renderBeforeEmailAdmin = render;
render = function () {
  renderBeforeEmailAdmin();
  applyEmailAdminView();
};

const switchViewBeforeEmailAdmin = switchView;
switchView = function (nextView, button) {
  switchViewBeforeEmailAdmin(nextView, button);
  if (nextView === "email") loadEmailAdmin();
};
