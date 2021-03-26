import express, { NextFunction, Response, Request, Errback } from "express";
import { subscribe } from "./lib/mqtt/mqtt";

const app = express();

import { HttpError, ErrorType } from "./lib/error.js";

import { strict as assert } from "assert";
import { start } from "./lib/ir2mqtt";

const debugRoute = require("./routes/debug/ir/ir-debug");

app.use(express.json());

app.use("/debug", debugRoute);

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
    assert(process.env.BROKER_URL, "No BROKER_URL specified");
    assert(process.env.TOPIC, "No BROKER_URL specified");
    //const mqttConnection = await subscribe(process.env.BROKER_URL!, process.env.TOPIC!)
    //mqttConnection.sendMessage("This message is pusblished by a Key event");
    start(process.env.BROKER_URL!, process.env.TOPIC!);
  } catch (e) {
    console.error(e);
  }
}
