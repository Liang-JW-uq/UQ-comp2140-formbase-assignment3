const { db, admin } = require("./../services/fire.service");

const recordRepo = {
    get: async () => {
        const records = [];     // array to store the record and firlds

        const snapshot = await db.collection("records").orderBy("addDate").get();
        for (const doc of snapshot.docs) {
            const { addDate, ...dataWithoutDate } = doc.data();
            
            // get all subcollection into answers array
            const answersSnapshot = await doc.ref.collection("answers").orderBy("addDate").get();
            const answers = answersSnapshot.docs.map(a => ({
                id: a.id,
                ...a.data()
            }));

            records.push({
                id: doc.id,
                ...dataWithoutDate, 
                answers
            });
        }
        return records;
    },

    getById: async (id) => {
        const doc = await db.collection("records").doc(id).get();
        if (!doc.exists) return null;

        const { addDate, ...dataWithoutDate } = doc.data();

        const answersSnapshot = await doc.ref.collection("answers").orderBy("addDate").get();
        const answers = answersSnapshot.docs.map(a => ({
            id: a.id, ...a.data()
        }));

        return {
            id: doc.id,
            ...dataWithoutDate, 
            answers
        };
    },

    getAllByFormId: async (formId) => {
        // get all records by form first
        const snapshot = await db.collection("records").where("formId", "==", formId).get();
        const records = [];

        // then build up records and fields subcollection
        for (const doc of snapshot.docs) {
            const { addDate, ...data } = doc.data(); // no need date for show

            const answersSnapshot = await doc.ref.collection("answers").orderBy("addDate").get();
            const answers = answersSnapshot.docs.map(a => {
                const { addDate, ...aData } = a.data();
                // cleaned data (aData) instead of the document snapshot
                return { id: a.id, ...aData }; 
            });

            records.push({
                id: doc.id,
                ...data,
                answers,
            });
        }
        
        return records;
    },

    insert: async (record) => {
        const recordData = {
            formId: record.formId,
            addDate: admin.firestore.FieldValue.serverTimestamp() // addDate is kept here for database timestamp sorting only
        };

        const docRef = await db.collection("records").add(recordData);
        record.id = docRef.id;

        if (record.answers && record.answers.length > 0) {
            for (const answer of record.answers) {
                const { id, ...answerData } = answer;
                await docRef.collection("answers").add({
                    ...answerData,
                    recordId: record.id,
                    addDate: admin.firestore.FieldValue.serverTimestamp()
                });
            }
        }

        return true; 
    },

    update: async (record) => {
        const recordRef = db.collection("records").doc(record.id);

        // update main record first
        await recordRef.update({
            formName: record.formName,
            formDescription: record.formDescription
        });

        // delete previous answers - simpler
        const answersSnapshot = await recordRef.collection("answers").get();
        for (const a of answersSnapshot.docs) {
            await recordRef.collection("answers").doc(a.id).delete();
        }

        // add back new ones
        if (record.answers && record.answers.length > 0) {
            for (const answer of record.answers) {
                const { id, ...answerData } = answer;
                await recordRef.collection("answers").add({
                    ...answerData,
                    recordId: record.id,
                    addDate: admin.firestore.FieldValue.serverTimestamp()
                });
            }
        }

        return true;
    },

    delete: async (id) => {
        const recordRef = db.collection("records").doc(id);

       const answersSnapshot = await recordRef.collection("answers").get();
        for (const a of answersSnapshot.docs) {
            await recordRef.collection("answers").doc(a.id).delete();
        }

        await recordRef.delete();

        return true;
    },

    // ====================================================
    // not really optimized - simple lookup only temporary / could use objects ???
    // ====================================================
    filter: async (formId, filters = [], logic = "AND") => {
        // first get all records for the form - slow
        const records = await recordRepo.getAllByFormId(formId);

        if (!filters.length) return records;

        const checkFilterMatch = (record, f) => {
            // search the answers array for the matching label
            const ans = record.answers.find(a => a.label === f.label);
            
            if (!ans) return false;
            
            // Extract comparison inputs
            const recordValue = ans.value || ans.answer;
            const isNum = ans.isNum === true;
            const operator = f.operator;
            const filterValue = f.value;
            
            if (recordValue === undefined || recordValue === null) return false;

            const isNumericComparison = ["gt", "lt", "gte", "lte"].includes(operator);
            
            let val = recordValue;
            let fVal = filterValue;

            // this part must convert value from firestore for number comparison
            // for string comparison, have to make sure both are lowercase first
            if (isNumericComparison && isNum) {
                val = Number(recordValue);
                fVal = Number(filterValue);
            } else if (typeof recordValue === 'string' && typeof filterValue === 'string') {
                val = recordValue.toLowerCase();
                fVal = filterValue.toLowerCase();
            }

            //debugger;

            // actual comparison checking
            switch(operator) {
                case "eq": return val == fVal; 
                case "contains": return typeof val === "string" && val.includes(fVal);
                case "startswith": return val.startsWith(fVal);
                case "gt": return val > fVal;
                case "lt": return val < fVal;
                case "gte": return val >= fVal;
                case "lte": return val <= fVal;
                default: return false;
            }
        };

        // -- filter by getting thru every subcollection of answers, even slower
        const filteredRecords = records.filter(record => {
           
            // this will return any fields that matches the single filter regardless of other filters
            // will have to filter again using the AND / OR below            
            const matchesSingleFilter = (f) => checkFilterMatch(record, f);

            // debugger;
            if (logic === "AND") {
                // evERY filter must pass.
                return filters.every(matchesSingleFilter);
            } 
            else { // OR
                // any one of filter must pass.
                return filters.some(matchesSingleFilter);
            }
        });

        return filteredRecords;
    },
};

module.exports = recordRepo;
