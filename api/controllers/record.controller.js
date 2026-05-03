const RecordRepo = require("./../repositories/record.repo");

const RecordController = {

    async get(req, res, next) {
        try {
            const records = await RecordRepo.get();
            res.json(records);
        } 
        catch (err) {
            next(err);
        }
    },

    async getById(req, res, next) {
        try {
            const { id } = req.params;

            const record = await RecordRepo.getById(id);
            res.json(record);
        } 
        catch (err) {
            next(err);
        }
    },

    async getAllByFormId(req, res, next) {
        try {
            const { id } = req.params;

            const records = await RecordRepo.getAllByFormId(id);
            res.json(records);
        } 
        catch (err) {
            next(err);
        }
    },

    async insert(req, res, next) {
        try {
            const data = req.body;
            await RecordRepo.insert(data);

            res.json({ success: 1 });
        } 
        catch (err) {
            next(err);
        }
    },

    async update(req, res, next) {
        try {
            const data = req.body;
            await RecordRepo.update(data);

            res.json({ success: 1 });
        } 
        catch (err) {
          next(err);
        }
    },

    async delete(req, res, next) {
        try {
          const { id } = req.params;
          await RecordRepo.delete(id);

          res.json({ success: 1 });
        } 
        catch (err) {
            next(err);
        }
    },

    async filter(req, res, next) {
        try {
            const { id: formId } = req.params
            const { filters, logic } = req.body;

            const results = await RecordRepo.filter(formId, filters, logic);
            res.json(results);
        } 
        catch (err) {
            next(err);
        }
    },
};

module.exports = RecordController;
