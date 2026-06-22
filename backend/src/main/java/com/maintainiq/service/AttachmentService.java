package com.maintainiq.service;

import com.maintainiq.exception.AttachmentScanException;
import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.Attachment;
import com.maintainiq.model.WorkOrder;
import com.maintainiq.repository.AttachmentRepository;
import com.maintainiq.repository.WorkOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class AttachmentService {

    private static final Set<String> ALLOWED_FILE_TYPES = Set.of("JPEG", "PNG", "PDF");

    private final AttachmentRepository attachmentRepository;
    private final WorkOrderRepository workOrderRepository;

    public AttachmentService(AttachmentRepository attachmentRepository,
                             WorkOrderRepository workOrderRepository) {
        this.attachmentRepository = attachmentRepository;
        this.workOrderRepository = workOrderRepository;
    }

    @Transactional
    public Attachment scanAndStore(Long workOrderId, String fileUrl, String fileType, Long uploadedBy) {
        WorkOrder workOrder = workOrderRepository.findById(workOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("WorkOrder", workOrderId));

        String normalizedType = fileType != null ? fileType.toUpperCase() : "";
        if (!ALLOWED_FILE_TYPES.contains(normalizedType)) {
            throw new AttachmentScanException("File type '" + fileType + "' is not allowed. Allowed types: JPEG, PNG, PDF");
        }

        Attachment attachment = new Attachment(workOrder, fileUrl);
        attachment.setFileType(normalizedType);
        attachment.setScanned(true);
        attachment.setUploadedBy(uploadedBy);

        return attachmentRepository.save(attachment);
    }

    @Transactional(readOnly = true)
    public List<Attachment> getAttachments(Long workOrderId) {
        return attachmentRepository.findByWorkOrderId(workOrderId);
    }
}
