const { db, admin } = require("../services/fire.service");
const recordRepo = require("./record.repo");

const formRepo = {
    get: async () => {
        const snapshot = await db.collection("forms").orderBy("addDate", "desc").get();
        const forms = [];

        for (const doc of snapshot.docs) {
            const data = doc.data();
            const formId = doc.id; // Get the ID of the current form

            // get records count for form
            const recordsQuery = db.collection("records").where("formId", "==", formId);
            const recordsSnapshot = await recordsQuery.get();
            const recordsCount = recordsSnapshot.size; 
            // ----------------------------------------------------

            const form = {
                id: formId,
                name: data.name,
                description: data.description,
                recordsCount: recordsCount, 
                fields: []
            };

            // -- fields subcollection - have to sort by sequence of field created
            const fieldsSnapshot = await doc.ref.collection("fields").orderBy("addDate").get();
            const formFields = [];
            
            // loop through fields subcollection documents
            for (const f of fieldsSnapshot.docs) {
                const fdata = f.data();
                formFields.push({
                    id: f.id,
                    label: fdata.label,
                    fieldType: fdata.fieldType,
                    options: fdata.options,
                    isNum: fdata.isNum,
                    isRequired: fdata.isRequired
                });
            }
            form.fields = formFields; // Assign the collected fields

            forms.push(form);
        }

        return forms;
    },

    // get form by ID with fields
    getById: async (id) => {
        const doc = await db.collection("forms").doc(id).get();
        if (!doc.exists) return null;

        const data = doc.data();
        const fieldsSnapshot = await doc.ref.collection("fields").orderBy("addDate").get();

        return {
            id: doc.id,
            name: data.name,
            description: data.description,
            fields: fieldsSnapshot.docs.map(f => {
                const fdata = f.data();
                return {
                    id: f.id,   // ** id not part of .data()
                    label: fdata.label,
                    fieldType: fdata.fieldType,
                    options: fdata.options,
                    isNum: fdata.isNum,
                    isRequired: fdata.isRequired
                };
            })
        };
    },

    // ins a form with fields
    insert: async (form) => {
        const { id, fields = [], ...formData } = form;

        // main form first
        const docRef = await db.collection("forms").add({
            ...formData,
            addDate: admin.firestore.FieldValue.serverTimestamp()
        });

        // -- subcollection fields
        for (const field of fields) {
            const { id, ...fieldData } = field; // remove frontend id
            await docRef.collection("fields").add({
                ...fieldData,
                formId: docRef.id,
                addDate: admin.firestore.FieldValue.serverTimestamp()
            });
        }

        return { ...form, id: docRef.id };
    },

    // update form and replace all fields, simple logic for now
    update: async (form) => {
        if (!form.id) throw new Error("Form ID is required for update");
        const { fields = [], ...formData } = form;
        const docRef = db.collection("forms").doc(form.id);

        // first, update form 
        await docRef.update({ ...formData });

        // delete all previous subcollection -- fields
        const fieldsSnapshot = await docRef.collection("fields").get();
        for (const f of fieldsSnapshot.docs) {
            await docRef.collection("fields").doc(f.id).delete();
        }

        // now, add backnew fields
        for (const field of fields) {
            const { id, ...fieldData } = field; // remove frontend id
            await docRef.collection("fields").add({
                ...fieldData,
                formId: form.id,
                addDate: admin.firestore.FieldValue.serverTimestamp()
            });
        }

        return form;
    },

    // delete form and its fields
    delete: async (formId) => {
        const formRef = db.collection("forms").doc(formId);
        const recordsSnap = await db.collection("records").where("formId", "==", formId).get();

        // first, remove all records with the formId
        for (const recordDoc of recordsSnap.docs) {
            await recordRepo.delete(recordDoc.id);
        }

        // now remove forms / fields
        const fieldsSnap = await formRef.collection("fields").get();
        for (const fieldDoc of fieldsSnap.docs) {
            await fieldDoc.ref.delete();
        }        
        await formRef.delete();

        return true;
  },
};

module.exports = formRepo;
