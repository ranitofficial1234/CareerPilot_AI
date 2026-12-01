import pdfParse from 'pdf-parse';
import axios from 'axios';

export const extractTextFromPDF = async (fileUrl) => {
  try {
    const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
    const data = await pdfParse(response.data);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to extract text from PDF');
  }
};