const formRepo = require("./../repositories/form.repo");

const FormController = {
    async get(req, res, next) {
        try {
            const forms = await formRepo.get();
            res.json(forms);
        } 
        catch (err) {
            next(err);
        }
    },

    async getById(req, res, next) {
        try {
            const { id } = req.params;
            const form = await formRepo.getById(id);
            res.json(form);
        } 
        catch (err) {
            next(err);
        }
    },

    async insert(req, res, next) {
        try {
            const { name, description, fields = [] } = req.body;

            if (!name || !description) {
                res.status(400).json({ error: "Missing required fields" });
                return;
            }

            //debugger;
            await formRepo.insert({ id: null, name, description, fields });
            res.json({ success: 1 });
        } 
        catch (err) {
            next(err);
        }
    },

    async update(req, res, next) {
        try {
            const formData = req.body;

            await formRepo.update(formData);
            res.json({ success: 1 });
        } 
        catch (err) {
            next(err);
        }
    },

    async delete(req, res, next) {
        try {
            const { id } = req.params;

            //debugger;
            await formRepo.delete(id);
            res.json({ success: 1 });
        } 
        catch (err) {
            next(err);
        }
    },
};

module.exports = FormController;
