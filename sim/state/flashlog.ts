namespace pxsim.flashlog {
    enum FlashLogTimeStampFormat {
        None = 0,
        Milliseconds = 1,
        Seconds = 10,
        Minutes = 600,
        Hours = 36000,
        Days = 864000,
    }

    let headers: string[] = [];
    let rows: string[][] = [];
    let currentRow: string[] = undefined;
    let timestampFormat: FlashLogTimeStampFormat = FlashLogTimeStampFormat.None;
    let mirrorToSerial = false;
    let logSize = 0;
    const logEnd = 121852;

    let lastRunId: string;
    function init() {
        const b = board();
        if (!b) return;
        if (b.runOptions && b.runOptions.id !== lastRunId) {
            lastRunId = b.runOptions.id;
            clear(false);
        }
    }

    export function beginRow(): number {
        init();
        if (currentRow)
            return DAL.DEVICE_INVALID_STATE;
        currentRow = [];
        return DAL.DEVICE_OK;
    }

    export function logData(key: string, value: string): number {
        init();
        if (!currentRow)
            return DAL.DEVICE_INVALID_STATE;
        let idx = headers.indexOf(key);
        if (idx < 0) {
            headers.push(key);
            idx = headers.length - 1;
        }
        while (currentRow.length <= idx) {
            currentRow.push("");
        }
        currentRow[idx] = value;
        return DAL.DEVICE_OK;
    }

    export function logString(value: string): number {
        init();
        if (!currentRow)
            return DAL.DEVICE_INVALID_STATE;
        currentRow.push(value);
        return DAL.DEVICE_OK;
    }

    export function endRow(): number {
        init();
        if (!currentRow)
            return DAL.DEVICE_INVALID_STATE;
        const row = currentRow.slice();
        currentRow = undefined;
        rows.push(row);
        const line = row.join(",");
        logSize += line.length + 1;
        if (logSize >= logEnd) {
            board().bus.queue(123 /* MICROBIT_ID_LOG */, 1 /* MICROBIT_LOG_EVT_LOG_FULL */);
            clear(false);
        }
        if (mirrorToSerial && runtime && runtime.board) {
            // Optional serial mirroring
        }
        return DAL.DEVICE_OK;
    }

    export function clear(fullErase: boolean): void {
        headers = [];
        rows = [];
        currentRow = undefined;
        logSize = 0;
    }

    export function setTimeStamp(format: number): void {
        timestampFormat = format;
    }

    export function setSerialMirroring(enable: boolean): void {
        mirrorToSerial = !!enable;
    }

    export function getNumberOfRows(fromRowIndex: number = 0): number {
        init();
        const total = (headers.length > 0 ? 1 : 0) + rows.length;
        return Math.max(0, total - fromRowIndex);
    }

    export function getRows(fromRowIndex: number, nRows: number): string {
        init();
        const all: string[] = [];
        if (headers.length > 0) {
            all.push(headers.join(","));
        }
        for (const r of rows) {
            all.push(r.join(","));
        }
        const slice = all.slice(fromRowIndex, fromRowIndex + nRows);
        return slice.join("\n");
    }
}
