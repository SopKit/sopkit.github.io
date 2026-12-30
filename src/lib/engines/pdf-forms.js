import { PDFCheckBox, PDFDropdown, PDFHexString, PDFName, PDFOptionList, PDFRadioGroup, PDFString, PDFTextField, StandardFonts, StandardFontEmbedder } from 'pdf-lib';
import { drawFields } from '@/lib/pdf/field-drawings';

const helvetica = StandardFontEmbedder.for(StandardFonts.Helvetica);

/** The letters the built-in form font lacks, or an empty list. */
function missingLetters(text) {
  const known = new Set(helvetica.encoding.supportedCodePoints);
  const letters = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(text), part => part.segment) : Array.from(text);
  return [...new Set(letters.filter(letter => Array.from(letter).some(char => !/[\n\r\t]/.test(char) && !known.has(char.codePointAt(0)))))];
}

/** What the form calls a field for its readers, or else its internal name. */
export function fieldTitle(field) {
  const tip = field.acroField.dict.lookup(PDFName.of('TU'));
  const text = tip instanceof PDFString || tip instanceof PDFHexString ? tip.decodeText().trim() : '';
  return text || field.getName();
}

function assertWritable(field, value) {
  const missing = missingLetters([value].flat().join(''));
  if (missing.length) throw new Error('The field "' + fieldTitle(field) + '" has ' + (missing.length === 1 ? 'a letter' : 'letters') +
    ' the built-in PDF form font cannot write: ' + missing.slice(0, 6).join(' ') + '. Use Latin letters, digits and common punctuation.');
}

/**
 * Many forms leave the letter size open. For a box with several lines pdf-lib
 * then picks one that is far too large, cuts the text off and stores that size.
 * So the size is chosen here: the one the form asks for if it is a usual one,
 * else 12 points, and smaller where the whole text needs it.
 */
function sizeLongText(field, text) {
  if (!field.isMultiline()) return;
  const look = field.acroField.getDefaultAppearance() ?? '';
  const open = /\/\S+\s+(-?[\d.]+)\s+Tf/.exec(look);
  if (!open) return;
  const boxes = field.acroField.getWidgets().map(widget => widget.getRectangle());
  if (!boxes.length) return;
  const width = Math.min(...boxes.map(box => box.width)) - 6;
  const height = Math.min(...boxes.map(box => box.height)) - 6;
  const fits = size => {
    let lines = 0;
    for (const paragraph of text.split(/\r\n|\r|\n/)) {
      let line = '';
      lines++;
      for (const word of paragraph.split(' ')) {
        const longer = line ? line + ' ' + word : word;
        if (line && helvetica.widthOfTextAtSize(longer, size) > width) { lines++; line = word; }
        else line = longer;
      }
    }
    return lines * helvetica.heightOfFontAtSize(size) * 1.2 <= height;
  };
  const asked = Number(open[1]);
  let size = asked > 0 && asked <= 18 ? asked : 12;
  while (size > 4 && !fits(size)) size -= .5;
  field.setFontSize(size);
}

export function getAcroForm(pdf) {
  if (pdf.catalog.getAcroForm()?.dict.has(PDFName.of('XFA'))) {
    throw new Error('This PDF contains an XFA form. Use a standard AcroForm PDF to edit fields.');
  }
  return pdf.getForm();
}

function kind(field) {
  if (field instanceof PDFTextField) return 'Text';
  if (field instanceof PDFCheckBox) return 'Checkbox';
  if (field instanceof PDFRadioGroup) return 'Radio group';
  if (field instanceof PDFDropdown) return 'Dropdown';
  if (field instanceof PDFOptionList) return 'Option list';
  return 'Unsupported field';
}

export function listFields(form) {
  return form.getFields().map(field => {
    const type = kind(field);
    const details = {
      name: field.getName(), type, required: field.isRequired(), readOnly: field.isReadOnly(),
    };
    if (type === 'Text') {
      return { ...details, value: field.getText() ?? '', maxLength: field.getMaxLength(), multiline: field.isMultiline() };
    }
    if (type === 'Checkbox') return { ...details, value: field.isChecked() };
    if (type === 'Radio group') return { ...details, value: field.getSelected() ?? null, choices: field.getOptions() };
    if (type === 'Dropdown' || type === 'Option list') {
      return { ...details, value: field.getSelected(), choices: field.getOptions(), multiselect: field.isMultiselect(),
        ...(type === 'Dropdown' ? {editable:field.isEditable()} : {}) };
    }
    return details;
  });
}

export function setFieldValues(form, values) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('Enter a JSON object of field names and values.');
  const entries = Object.entries(values);
  if (!entries.length) throw new Error('Enter at least one field value.');
  for (const [name, value] of entries) {
    const field = form.getFieldMaybe(name);
    if (!field) throw new Error('Unknown field ' + name + '. Inspect the PDF to see its field names.');
    if (field.isReadOnly()) throw new Error('The field ' + name + ' is read-only.');
    const type = kind(field);
    if (type === 'Text') {
      if (typeof value !== 'string') throw new Error(name + ' requires text.');
      assertWritable(field, value);
      const limit = field.getMaxLength();
      if (limit !== undefined && value.length > limit) throw new Error('The field "' + fieldTitle(field) + '" takes at most ' + limit + ' characters.');
      field.setText(value);
      sizeLongText(field, value);
    } else if (type === 'Checkbox') {
      if (typeof value !== 'boolean') throw new Error(name + ' requires true or false.');
      if (value) field.check();
      else field.uncheck();
    } else if (type === 'Radio group' || type === 'Dropdown' || type === 'Option list') {
      if (value === null || (Array.isArray(value) && !value.length)) { field.clear(); continue; }
      const multiple = type !== 'Radio group' && field.isMultiselect();
      const choices = typeof value === 'string' ? [value] : value;
      const editable = type === 'Dropdown' && field.isEditable();
      if (!Array.isArray(choices) || (!multiple && choices.length !== 1) ||
        new Set(choices).size !== choices.length ||
        choices.some(choice => typeof choice !== 'string' || (!editable && !field.getOptions().includes(choice)))) {
        throw new Error('Choose a listed option for ' + name + (multiple ? ' or provide an array of listed options.' : '.'));
      }
      if (type !== 'Radio group') assertWritable(field, choices);
      field.select(multiple ? choices : choices[0]);
    } else {
      throw new Error('Editing this field type is unavailable for ' + name + '.');
    }
  }
  try {
    drawFields(form);
  } catch (error) {
    if (error.message.includes('WinAnsi cannot encode')) throw new Error('A field value contains characters outside the built-in PDF form font.');
    throw error;
  }
}

export function createFields(pdf, input) {
  if (!Array.isArray(input) || !input.length || input.length > 200) throw new Error('Provide an array of 1 to 200 field definitions.');
  const form = getAcroForm(pdf);
  for (const definition of input) {
    if (!definition || typeof definition !== 'object' || Array.isArray(definition)) throw new Error('Each field definition must be an object.');
    const {name,type,page=1,x,y,width,height,choices,required=false} = definition;
    if (typeof name !== 'string' || name.trim() !== name || !name || name.split('.').some(part => !part)) throw new Error('Use a nonempty field name.');
    if (form.getFieldMaybe(name)) throw new Error('There is already a PDF form field named ' + name + '.');
    if (!Number.isInteger(page) || page < 1 || page > pdf.getPageCount()) throw new Error('Choose an existing page for ' + name + '.');
    const canvas = pdf.getPage(page-1);
    const box = canvas.getCropBox();
    if (![x,y,width,height].every(Number.isFinite) || x < box.x || y < box.y || width <= 0 || height <= 0 ||
      x+width > box.x+box.width || y+height > box.y+box.height) throw new Error('The rectangle for ' + name + ' falls outside the page crop box.');
    let field;
    if (type === 'text') {
      field = form.createTextField(name);
      if (definition.multiline === true) field.enableMultiline();
    } else if (type === 'checkbox') {
      field = form.createCheckBox(name);
    } else if (type === 'dropdown' || type === 'list') {
      if (!Array.isArray(choices) || !choices.length || new Set(choices).size !== choices.length ||
        choices.some(choice => typeof choice !== 'string' || !choice.trim())) throw new Error('Choose distinct, nonempty options for ' + name + '.');
      field = type === 'dropdown' ? form.createDropdown(name) : form.createOptionList(name);
      field.addOptions(choices);
      if (type === 'dropdown' && definition.editable === true) field.enableEditing();
      if (type === 'list' && definition.multiselect === true) field.enableMultiselect();
    } else {
      throw new Error('Choose text, checkbox, dropdown or list for ' + name + '.');
    }
    if (required === true) field.enableRequired();
    const borderWidth = Math.min(1,width/4,height/4);
    try {
      field.addToPage(canvas,{x:x+borderWidth/2,y:y+borderWidth/2,width:width-borderWidth,height:height-borderWidth,borderWidth});
    } catch (error) {
      if (error.message.includes('WinAnsi cannot encode')) throw new Error('A choice for ' + name + ' contains characters outside the built-in PDF form font.');
      throw error;
    }
  }
}
