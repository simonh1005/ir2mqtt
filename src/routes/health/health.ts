import express = require("express");
import { HttpError } from "../../lib/error";
let router = express.Router();

import { ConnectionStatus } from "../../lib/common/ConnectionStatus";

import { getAppStatus } from "../../lib/ir2mqtt";

router.get("/", async function (req, res, next) {
  let code = 200;
  let status = getAppStatus();
  if (
    status.irConnectionStatus !== ConnectionStatus.healthy ||
    status.mqttConnectionStatus !== ConnectionStatus.healthy
  ) {
    code = 503;
  }
  res.status(code).send(status);
  next();
});

module.exports = router;
