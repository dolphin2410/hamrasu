import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';

exports.handler = async (event) => {
    const jsonBody = JSON.parse(event.body)

    let { query, page = 0 } = jsonBody
    query = query.replace(' ', '')

    try {
        const filePath = path.resolve(__dirname, `data/25-2.xls`);

        const fileBuffer = fs.readFileSync(filePath);
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

        const filteredData = data.map(r => {
            if (query.includes(r['주담당교수'])) {
                for (let alphabet of query.replace(r['주담당교수'], '')) {
                    if (!r['교과목명'].includes(alphabet)) {
                        return [r, -1]
                    }
                }
                return [r, r['교과목명'].length - query.length + 5]
            }

            for (let alphabet of query) {
                if (!r['교과목명'].includes(alphabet)) {
                    return [r, -1]
                }
            }

            return [r, r['교과목명'].length - query.length]
        }).filter(x => x[1] !== -1)

        const pages = Math.ceil(filteredData.length / 5)

        let _data = filteredData.sort((a, b) => a[1] - b[1]).map(x => x[0])

        if (5 * page >= filteredData.length) {
            _data = []
        } else {
            _data = _data.splice(page * 5)

            if (_data.length > 5) {
                _data = [_data[0], _data[1], _data[2], _data[3], _data[4]]
            }
        }

        let finalData = _data.map((r) => ({
            professor: r['주담당교수'],
            lecture: r['교과목명'],
            time: r['수업교시'],
            ratio: parseInt(r['수강신청인원']) / parseInt(r['정원'].split('(')[0])
        }))

        return {
            statusCode: 200,
            body: JSON.stringify({ data: finalData, pages }),
        };
    } catch (error) {
        console.error('Error processing Excel file:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to process Excel file' }),
        };
    }
}