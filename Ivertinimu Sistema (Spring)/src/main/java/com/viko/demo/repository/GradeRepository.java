package com.viko.demo.repository;

import com.viko.demo.models.Grade;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findByStudentId(Long studentId);
    List<Grade> findBySubjectId(Long subjectId);
    List<Grade> findByTeacherId(Long teacherId);
    List<Grade> findByStudentIdAndSubjectId(Long studentId, Long subjectId);
}
