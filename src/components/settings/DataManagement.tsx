import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Database, Download, Upload } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { exportData, importData } from '@/services/dataTransfer';

export default function DataManagement() {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleExportData = async () => {
    try {
      setIsExporting(true);
      const json = await exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `matgoc-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Data exported successfully');
    } catch (error) {
      console.error(error);
      toast.error('Failed to export data');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    document.getElementById('import-file')?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('This will merge imported data with your current data. Existing duplicates will be skipped. Continue?')) {
      e.target.value = '';
      return;
    }

    try {
      setIsImporting(true);
      const text = await file.text();
      const result = await importData(text);
      
      if (result.success) {
        toast.success(result.message);
        // Reload to reflect changes
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to read file');
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database size={20} className="text-violet-400" />
          Data Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-400 mb-4">
          Backup your learning progress and settings to transfer between devices.
          Importing will merge with your current data without losing existing progress.
        </p>
        <div className="flex gap-3">
          <Button
            onClick={handleExportData}
            loading={isExporting}
            icon={<Download size={18} />}
          >
            Export Data
          </Button>
          <Button
            variant="secondary"
            onClick={handleImportClick}
            loading={isImporting}
            icon={<Upload size={18} />}
          >
            Import Data
          </Button>
          <input
            type="file"
            id="import-file"
            className="hidden"
            accept=".json"
            onChange={handleFileChange}
          />
        </div>
      </CardContent>
    </Card>
  );
}
