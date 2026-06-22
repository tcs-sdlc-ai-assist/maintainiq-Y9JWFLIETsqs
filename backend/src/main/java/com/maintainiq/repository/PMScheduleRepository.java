package com.maintainiq.repository;

import com.maintainiq.model.PMSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PMScheduleRepository extends JpaRepository<PMSchedule, Long> {

    List<PMSchedule> findByAssetId(Long assetId);

    List<PMSchedule> findByNextDueDateBefore(LocalDate date);
}
