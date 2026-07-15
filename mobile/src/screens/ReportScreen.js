import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { analyzeDocuments } from '../services/api';
import { colors, spacing } from '../constants/theme';

function Field({ label, value }) {
  if (!value) return null;
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

function Section({ title, children }) {
  if (!children) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function ReportScreen({ route }) {
  const { photos } = route.params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [report, setReport] = useState(null);
  const [pdfBase64, setPdfBase64] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const result = await analyzeDocuments(photos);
        if (!cancelled) {
          setReport(result.report);
          setPdfBase64(result.pdfBase64);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [photos]);

  async function exportPdf() {
    if (!pdfBase64) return;
    try {
      setExporting(true);
      const fileUri = `${FileSystem.documentDirectory}medical-report-${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(fileUri, pdfBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'application/pdf' });
      }
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Analyzing document…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Something went wrong:</Text>
        <Text style={styles.errorDetail}>{error}</Text>
      </View>
    );
  }

  if (!report) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {report.urgentFlag && (
        <View style={styles.urgentBanner}>
          <Text style={styles.urgentText}>
            ⚠️ {report.urgentNote || 'This document contains an urgent finding. Please contact your provider promptly.'}
          </Text>
        </View>
      )}

      <Text style={styles.title}>{report.documentType || 'Document Explanation'}</Text>

      <Section title="Document Details">
        <Field label="Date" value={report.identification?.date} />
        <Field label="Patient" value={report.identification?.patientName} />
        <Field label="Ordering Physician" value={report.identification?.orderingPhysician} />
        <Field label="Facility" value={report.identification?.facility} />
        <Field label="Reading Confidence" value={report.identification?.confidence} />
      </Section>

      {report.medications?.length > 0 && (
        <Section title="Medications">
          {report.medications.map((med, i) => (
            <View key={i} style={styles.subCard}>
              <Text style={styles.subCardTitle}>
                {med.brandName || med.genericName || `Medication ${i + 1}`}
              </Text>
              <Field label="Generic Name" value={med.genericName} />
              <Field label="Drug Class" value={med.drugClass} />
              <Field label="Purpose" value={med.purpose} />
              <Field label="How It Works" value={med.howItWorks} />
              <Field label="Administration Advice" value={med.administrationAdvice} />
              <Field label="Common Side Effects" value={med.commonSideEffects} />
              <Field label="Serious Side Effects" value={med.seriousSideEffects} />
              <Field label="Precautions" value={med.precautions} />
              <Field label="Pregnancy/Breastfeeding" value={med.pregnancyBreastfeeding} />
              <Field label="Drug Interactions" value={med.drugInteractions} />
              <Field label="Storage" value={med.storage} />
            </View>
          ))}
        </Section>
      )}

      {report.labTests?.length > 0 && (
        <Section title="Laboratory Tests Requested">
          {report.labTests.map((test, i) => (
            <View key={i} style={styles.subCard}>
              <Text style={styles.subCardTitle}>{test.testName}</Text>
              <Field label="Measures" value={test.measures} />
              <Field label="Why Ordered" value={test.whyOrdered} />
              <Field label="Patient Prep" value={test.patientPrep} />
              <Field label="Specimen" value={test.specimen} />
              <Field label="Turnaround Time" value={test.turnaroundTime} />
              <Field label="High May Indicate" value={test.highMayIndicate} />
              <Field label="Low May Indicate" value={test.lowMayIndicate} />
            </View>
          ))}
        </Section>
      )}

      {report.labResults?.table?.length > 0 && (
        <Section title="Laboratory Results">
          {report.labResults.table.map((row, i) => (
            <View key={i} style={styles.subCard}>
              <Text style={styles.subCardTitle}>
                {row.test}: {row.result} ({row.status})
              </Text>
              <Field label="Reference Range" value={row.referenceRange} />
              <Field label="Explanation" value={row.explanation} />
            </View>
          ))}
          <Field label="Abnormal Results" value={report.labResults.abnormalResults} />
          <Field label="Possible Clinical Significance" value={report.labResults.possibleClinicalSignificance} />
          <Field label="Overall Summary" value={report.labResults.overallSummary} />
        </Section>
      )}

      <Section title="Imaging Findings">
        <Text style={styles.fieldValue}>{report.imagingFindings}</Text>
      </Section>

      <Section title="Pathology Findings">
        <Text style={styles.fieldValue}>{report.pathologyFindings}</Text>
      </Section>

      {report.summary && (
        <Section title="Overall Summary">
          <Field label="Key Findings" value={report.summary.keyFindings} />
          <Field label="Follow-up Items" value={report.summary.followUpItems} />
          <Field label="Questions for Doctor" value={report.summary.questionsForDoctor} />
          <Field label="Lifestyle Considerations" value={report.summary.lifestyleConsiderations} />
          <Field label="Educational Notes" value={report.summary.educationalNotes} />
        </Section>
      )}

      <TouchableOpacity style={styles.exportButton} onPress={exportPdf} disabled={exporting}>
        <Text style={styles.exportButtonText}>
          {exporting ? 'Preparing PDF…' : '📄 Export / Share as PDF'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Educational Disclaimer: This explanation is for educational purposes
        only and should not replace evaluation or treatment recommendations
        from your physician or other qualified healthcare professional.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  loadingText: { marginTop: spacing.md, color: colors.textMuted },
  errorText: { fontSize: 16, fontWeight: '700', color: colors.danger },
  errorDetail: { marginTop: spacing.sm, color: colors.textMuted, textAlign: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  urgentBanner: {
    backgroundColor: '#fef2f2',
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  urgentText: { color: colors.danger, fontWeight: '600' },
  section: { marginBottom: spacing.lg },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  subCard: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subCardTitle: { fontWeight: '700', fontSize: 15, color: colors.text, marginBottom: spacing.xs },
  field: { marginBottom: spacing.xs },
  fieldLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  fieldValue: { fontSize: 14, color: colors.text },
  exportButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  exportButtonText: { color: 'white', fontWeight: '700', fontSize: 15 },
  disclaimer: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
});
