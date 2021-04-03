import express = require("express");
import { HttpError } from "../../../lib/error";
let router = express.Router();

import { emit } from "../../../lib/ir/ir-mock-emitter";

router.put("/ir/button/:code/press", async function (req, res, next) {
  const code = parseInt(req.params.code);
  if (isNaN(code)) return next(new HttpError(400, "Please specify valid code"));
  try {
    emit(code);
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
