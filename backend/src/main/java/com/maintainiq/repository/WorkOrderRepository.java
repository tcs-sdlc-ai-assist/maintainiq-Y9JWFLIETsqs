package com.maintainiq.repository;

import com.maintainiq.model.WorkOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkOrderRepository extends JpaRepository<WorkOrder, Long> {

    List<WorkOrder> findByStatus(String status);

    List<WorkOrder> findByAssignedTo(Long assignedTo);

    List<WorkOrder> findByStatusIn(List<String> statuses);
}
