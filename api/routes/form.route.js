const express = require("express");
const router = express.Router();
const FormController = require("./../controllers/form.controller");

// ----------------------
// form ROUTES
// ----------------------

// get all forms
router.get("/", FormController.get);

// get form by ID (with its fields)
router.get("/:id", FormController.getById);

// create a new form
router.post("/", FormController.insert);

// update form details (name/description)
router.put("/", FormController.update);

// delete form and its fields
router.delete("/:id", FormController.delete);

// ddd a new field to a form
// router.post("/:id/fields", FormController.addField);
// // get all fields for a form
// router.get("/:id/fields", FormController.getFields);
// // delete a specific field from a form
// router.delete("/:formId/fields/:fieldId", FormController.deleteField);

module.exports = router;
