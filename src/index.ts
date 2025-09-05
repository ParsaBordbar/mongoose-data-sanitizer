import { Schema, type UpdateQuery } from "mongoose";

type Sanitizable = string | Record<string, any> | Array<any>;

const sanitize = (value: Sanitizable) : Sanitizable => {
  if (typeof value === "string") {
    try {
      return value.normalize("NFC");
    } catch {
      return Buffer.from(value, "binary")
        .toString("utf8")
        .replace(/[^\x20-\x7E\u00A0-\uFFFF]/g, "");
    }
  }

  if (Array.isArray(value)) {
    return value.map(sanitize);
  }

  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) {
      value[key] = sanitize(value[key]);
    }
    return value;
  }

  return value;
}


function sanitizerPlugin(schema: Schema): void {
  schema.pre("save", function (next) {
    // @ts-ignore _doc is private in Mongoose but exists
    this._doc = sanitize(this._doc);
    next();
  });

  schema.pre(["updateOne", "findOneAndUpdate", "updateMany"], function (next) {
    if (this.getUpdate()) {
      this.setUpdate(sanitize as UpdateQuery<any>);
    }
    next();
  });
}

export { sanitizerPlugin }
