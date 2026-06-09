import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';

exports.handler = async (event) => {
    const jsonBody = JSON.parse(event.body)

    const { query } = jsonBody

    try {
        const filePath = path.resolve(__dirname, `data/sugangdata.xls`);

        const fileBuffer = fs.readFileSync(filePath);
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

        const filteredData = data.filter(r => {
            if (query.includes(r['주담당교수'])) {
                for (let alphabet of query.replace(r['주담당교수'], '')) {
                    if (!r['교과목명'].includes(alphabet)) {
                        return false
                    }
                }
                return true
            }

            for (let alphabet of query) {
                if (!r['교과목명'].includes(alphabet)) {
                    return false
                }
            }

            return true

        })

        let _data = filteredData

        if (filteredData.length > 5) {
            _data = [filteredData[0], filteredData[1], filteredData[2], filteredData[3], filteredData[4]]
        }

        let finalData = _data.map((r) => ({
            professor: r['주담당교수'],
            lecture: r['교과목명'],
            time: r['수업교시'],
            ratio: parseInt(r['수강신청인원']) / parseInt(r['정원'].split('(')[0])
        }))

        return {
            statusCode: 200,
            body: JSON.stringify({ data: finalData }),
        };
    } catch (error) {
        console.error('Error processing Excel file:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to process Excel file' }),
        };
    }
}