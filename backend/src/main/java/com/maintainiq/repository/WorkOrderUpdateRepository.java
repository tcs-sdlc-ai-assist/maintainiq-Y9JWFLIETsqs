package com.maintainiq.repository;

import com.maintainiq.model.WorkOrderUpdate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkOrderUpdateRepository extends JpaRepository<WorkOrderUpdate, Long> {

    List<WorkOrderUpdate> findByWorkOrderIdOrderBySavedAtDesc(Long workOrderId);

    List<WorkOrderUpdate> findByWorkOrderIdAndDraftTrue(Long workOrderId);
}
