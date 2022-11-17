import express, { NextFunction, Response, Request, Errback } from "express";
import { subscribe } from "./lib/mqtt/mqtt";

const app = express();

import { HttpError, ErrorType } from "./lib/error.js";

import { strict as assert } from "assert";
import { start } from "./lib/ir2mqtt";

const debugRoute = require("./routes/debug/ir/ir-debug");
const healthRoute = require("./routes/health/health");

app.use(express.json());

app.use("/debug", debugRoute);
app.use("/health", healthRoute);

require("console-stamp")(console);

//Error Middleware
app.use(function (err: Error, req: Request, res: Response, next: NextFunction) {
  var customError: HttpError = HttpError.createError(undefined, undefined, err);
  if (customError.errorObject) {
    console.error(customError.httpCode + ": " + customError.errorObject.stack);
  } else {
    console.error(customError.httpCode + ": " + customError.message);
  }
  res.status(customError.httpCode).json({ error: customError.message });
  next();
});

app
  .listen(process.env.PORT, () => {
    console.log(`server is listening on ${process.env.PORT}`);
    init();
  })
  .on("error", (err: any) => {
    console.error(err);
  });

process.on("uncaughtException", (err) => {
  console.error("There was an uncaught error", err);
  //process.exit(1) //mandatory (as per the Node.js docs)
});

async function init() {
  try {
    const mandatoryEnv = [
      "BROKER_URL",
      "TOPIC",
      "EVENT_DEVICE",
      "LIRC_DEVICE",
      "TOML_PATH",
    ];
    mandatoryEnv.forEach((env) =>
      assert(
        process.env[env],
        `Mandatory environement variable ${env} not specified`
      )
    );
    start(
      process.env.BROKER_URL!,
      process.env.TOPIC!,
      process.env.EVENT_DEVICE!,
      process.env.LIRC_DEVICE!,
      process.env.TOML_PATH!
    );
  } catch (e) {
    console.error(e);
  }
}
