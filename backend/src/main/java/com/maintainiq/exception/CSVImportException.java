package com.maintainiq.exception;

import java.util.Collections;
import java.util.List;

public class CSVImportException extends RuntimeException {

    private final List<String> rowErrors;

    public CSVImportException(String message) {
        super(message);
        this.rowErrors = Collections.emptyList();
    }

    public CSVImportException(String message, List<String> rowErrors) {
        super(message);
        this.rowErrors = rowErrors != null ? List.copyOf(rowErrors) : Collections.emptyList();
    }

    public List<String> getRowErrors() {
        return rowErrors;
    }
}
