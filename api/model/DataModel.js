/**
 * Form class with fields array (POCO for easier app logic)
 */
class Form {
    constructor(id, name, description, fields = []) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.fields = fields; // Array<Field> populated from subcollection

        this.addDate = addDate
    }
}
/**
 * field class (subcollection)
 */
class Field {
    constructor(id, label, fieldType, options, isRequired, isNum, addDate) {
        this.id = id;                           // firestore - document auto id

        this.label = label;                     // text
        this.fieldType = fieldType;             // Text / Multiline / Dropdown / Location / Media - Location (langtitud/longtidue) - Media - local path to image
        this.options = options;                 // firestore - marray field of dropdown options
        this.isNum = isNum;                     // firestore - boolean
        this.isRequired = isRequired;           // firestore - boolean

        this.addDate = addDate;
    }
}
/**
 * record class with answers array (POCO for easier app logic)
 */
class Record {
    constructor(id, formId, addDate, answers = []) {
        this.id = id;
        this.formId = formId;
        this.answers = answers;                 // Array<Answer> populated from subcollection

        this.addDate = addDate;                 // create timestamp
    }
}
/**
 * ans class (subcollection)    
 */
class Answer {
    constructor(id, recordId, label, fieldType, value, addDate) {
        this.id = id;                           // reference to Field.id
        this.recordId = recordId;

        this.label = label;                     // field name
        this.fieldType = fieldType;             // Text / Multiline / Dropdown / Location / Media - Location (langtitud/longtidue) - Media 
        this.value = value                      //
        this.isNum = isNum;                     // firestore - boolean
        this.isRequired = isRequired;           // firestore - boolean

        this.addDate = addDate;                 // create datetime

        // ??? - should we have different fields for types like location / media path - ??? //
    }
}
