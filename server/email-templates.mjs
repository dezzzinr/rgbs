import { randomUUID } from "node:crypto";
import { fail, one, rows, insert, patch, stamp, text, response } from "./core.mjs";

function input(d) {
  return {
    name: text(d.name, 80, 2, true),
    subject: text(d.subject, 180, 2, true),
    message: text(d.message, 5000, 1, true),
  };
}

function templateId(value) {
  if (!/^[a-f0-9-]{36}$/i.test(value || ""))
    fail(422, "Invalid email template id");
  return value;
}

const publicFields = "id,name,subject,message,created_at,updated_at";

export async function emailTemplatesRoute(q, req, p, d, user) {
  if (p[0] !== "email-templates") return null;
  if (p.length === 1 && req.method === "GET")
    return response(
      await rows(
        q,
        `SELECT ${publicFields} FROM email_templates ORDER BY lower(name),id`,
      ),
    );
  if (p.length === 1 && req.method === "POST") {
    const value = input(d);
    if (
      await one(q, "SELECT id FROM email_templates WHERE lower(name)=lower($1)", [
        value.name,
      ])
    )
      fail(409, "A template with that name already exists");
    try {
      const created = await insert(q, "email_templates", {
        id: randomUUID(),
        ...value,
        created_by: user.id,
        updated_by: user.id,
        created_at: await stamp(q),
        updated_at: await stamp(q),
      });
      return response(
        Object.fromEntries(
          ["id", "name", "subject", "message", "created_at", "updated_at"].map(
            (key) => [key, created[key]],
          ),
        ),
        201,
      );
    } catch (error) {
      if (error.code === "23505")
        fail(409, "A template with that name already exists");
      throw error;
    }
  }
  if (p.length === 2) {
    const id = templateId(p[1]);
    if (req.method === "PUT") {
      const value = input(d);
      const exists = await one(q, "SELECT id FROM email_templates WHERE id=$1", [
        id,
      ]);
      if (!exists) fail(404, "Email template not found");
      if (
        await one(
          q,
          "SELECT id FROM email_templates WHERE lower(name)=lower($1) AND id<>$2",
          [value.name, id],
        )
      )
        fail(409, "A template with that name already exists");
      try {
        const updated = await patch(q, "email_templates", id, {
          ...value,
          updated_by: user.id,
          updated_at: await stamp(q),
        });
        return response(
          Object.fromEntries(
            ["id", "name", "subject", "message", "created_at", "updated_at"].map(
              (key) => [key, updated[key]],
            ),
          ),
        );
      } catch (error) {
        if (error.code === "23505")
          fail(409, "A template with that name already exists");
        throw error;
      }
    }
    if (req.method === "DELETE") {
      const deleted = await one(
        q,
        "DELETE FROM email_templates WHERE id=$1 RETURNING id",
        [id],
      );
      if (!deleted) fail(404, "Email template not found");
      return response({ deleted: true });
    }
  }
  return null;
}
