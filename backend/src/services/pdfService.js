const PDFDocument = require('pdfkit');

const DISCLAIMER =
  'This explanation is for educational purposes only and should not ' +
  'replace evaluation or treatment recommendations from your physician ' +
  'or other qualified healthcare professional.';

function addHeading(doc, text) {
  doc.moveDown(0.5).fontSize(14).font('Helvetica-Bold').text(text);
  doc.font('Helvetica').fontSize(11);
}

function addField(doc, label, value) {
  if (!value) return;
  doc.font('Helvetica-Bold').text(`${label}: `, { continued: true });
  doc.font('Helvetica').text(value);
}

/**
 * Builds a PDF report from the structured report object returned by
 * claudeService.analyzeDocument, and streams it to the given writable
 * stream (e.g. an Express response, or a fs.WriteStream).
 */
function buildReportPdf(report, writeStream) {
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(writeStream);

  doc.fontSize(18).font('Helvetica-Bold').text('Medical Document Explanation');
  doc.fontSize(10).font('Helvetica').fillColor('#555').text(new Date().toLocaleString());
  doc.fillColor('black');

  addHeading(doc, `Document Type: ${report.documentType || 'Unknown'}`);

  if (report.identification) {
    const id = report.identification;
    addField(doc, 'Date', id.date);
    addField(doc, 'Patient', id.patientName);
    addField(doc, 'Ordering Physician', id.orderingPhysician);
    addField(doc, 'Facility', id.facility);
    addField(doc, 'Reading Confidence', id.confidence);
  }

  if (report.medications && report.medications.length > 0) {
    addHeading(doc, 'Medications');
    report.medications.forEach((med, i) => {
      doc.moveDown(0.3).font('Helvetica-Bold').text(
        `${i + 1}. ${med.brandName || med.genericName || 'Unnamed medication'}`
      );
      doc.font('Helvetica');
      addField(doc, 'Generic Name', med.genericName);
      addField(doc, 'Drug Class', med.drugClass);
      addField(doc, 'Purpose', med.purpose);
      addField(doc, 'How It Works', med.howItWorks);
      addField(doc, 'Administration Advice', med.administrationAdvice);
      addField(doc, 'Common Side Effects', med.commonSideEffects);
      addField(doc, 'Serious Side Effects', med.seriousSideEffects);
      addField(doc, 'Precautions', med.precautions);
      addField(doc, 'Pregnancy/Breastfeeding', med.pregnancyBreastfeeding);
      addField(doc, 'Drug Interactions', med.drugInteractions);
      addField(doc, 'Storage', med.storage);
    });
  }

  if (report.labTests && report.labTests.length > 0) {
    addHeading(doc, 'Laboratory Tests Requested');
    report.labTests.forEach((test) => {
      doc.moveDown(0.3).font('Helvetica-Bold').text(test.testName);
      doc.font('Helvetica');
      addField(doc, 'Measures', test.measures);
      addField(doc, 'Why Ordered', test.whyOrdered);
      addField(doc, 'Patient Prep', test.patientPrep);
      addField(doc, 'Specimen', test.specimen);
      addField(doc, 'Turnaround Time', test.turnaroundTime);
      addField(doc, 'High May Indicate', test.highMayIndicate);
      addField(doc, 'Low May Indicate', test.lowMayIndicate);
    });
  }

  if (report.labResults && report.labResults.table && report.labResults.table.length > 0) {
    addHeading(doc, 'Laboratory Results');
    report.labResults.table.forEach((row) => {
      doc.moveDown(0.2).font('Helvetica-Bold').text(`${row.test}: `, { continued: true });
      doc
        .font('Helvetica')
        .text(`${row.result}  (Ref: ${row.referenceRange})  [${row.status}]`);
      if (row.explanation) doc.font('Helvetica-Oblique').text(row.explanation);
      doc.font('Helvetica');
    });
    addField(doc, 'Abnormal Results', report.labResults.abnormalResults);
    addField(doc, 'Possible Clinical Significance', report.labResults.possibleClinicalSignificance);
    addField(doc, 'Overall Summary', report.labResults.overallSummary);
  }

  if (report.imagingFindings) {
    addHeading(doc, 'Imaging Findings');
    doc.text(report.imagingFindings);
  }

  if (report.pathologyFindings) {
    addHeading(doc, 'Pathology Findings');
    doc.text(report.pathologyFindings);
  }

  if (report.summary) {
    addHeading(doc, 'Overall Summary');
    addField(doc, 'Key Findings', report.summary.keyFindings);
    addField(doc, 'Follow-up Items', report.summary.followUpItems);
    addField(doc, 'Questions for Doctor', report.summary.questionsForDoctor);
    addField(doc, 'Lifestyle Considerations', report.summary.lifestyleConsiderations);
    addField(doc, 'Educational Notes', report.summary.educationalNotes);
  }

  if (report.urgentFlag) {
    doc.moveDown().fillColor('red').font('Helvetica-Bold')
      .text(`URGENT: ${report.urgentNote || 'This document contains an urgent finding. Contact your provider promptly.'}`);
    doc.fillColor('black').font('Helvetica');
  }

  doc.moveDown(1).fontSize(9).font('Helvetica-Oblique').fillColor('#555')
    .text(`Educational Disclaimer: ${DISCLAIMER}`);

  doc.end();
}

module.exports = { buildReportPdf };
