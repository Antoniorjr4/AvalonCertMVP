// src/lib/utils/excel.ts
import * as XLSX from 'xlsx';
import { Certificate } from '@/types/certificate';

export async function processExcelFile(file: File): Promise<Certificate[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { 
          type: 'binary',
          cellDates: true,
          cellNF: false,
          cellText: false
        });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

        // Validar e formatar os dados
        const certificates = jsonData.map((row: any, index: number): Certificate => {
          if (!row.alphanumericId || !row.certificateType || !row.category) {
            throw new Error(`Linha ${index + 2}: Campos obrigatórios faltando`);
          }

          // Validar alphanumericId
          if (!/^[A-Za-z0-9]{8,64}$/.test(row.alphanumericId)) {
            throw new Error(`Linha ${index + 2}: ID inválido "${row.alphanumericId}"`);
          }

          return {
            alphanumericId: row.alphanumericId.toString(),
            certificateType: row.certificateType.toString(),
            category: row.category.toString(),
            additionalData: row.additionalData?.toString() || ''
          };
        });

        // Verificar limite de certificados
        if (certificates.length > 50) {
          throw new Error('O arquivo contém mais de 50 certificados');
        }

        resolve(certificates);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error('Erro ao ler o arquivo'));
    };

    reader.readAsBinaryString(file);
  });
}