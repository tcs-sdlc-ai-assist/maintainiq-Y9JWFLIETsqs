package com.maintainiq.repository;

import com.maintainiq.model.SlaEscalation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SlaEscalationRepository extends JpaRepository<SlaEscalation, Long> {

    Optional<SlaEscalation> findByWorkOrderId(Long workOrderId);

    List<SlaEscalation> findByBreachedTrue();
}
