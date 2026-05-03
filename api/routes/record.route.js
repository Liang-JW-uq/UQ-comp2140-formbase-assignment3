const express = require("express");
const router = express.Router();
const RecordController = require("./../controllers/record.controller");

// ----------------------
// rrecord routes
// ----------------------

router.get("/", RecordController.get);

router.get("/:id", RecordController.getById);
router.get("/form/:id", RecordController.getAllByFormId)

router.post("/", RecordController.insert);
router.post("/filter/form/:id", RecordController.filter)

router.put("/", RecordController.update);


router.delete("/:id", RecordController.delete);


module.exports = router;
