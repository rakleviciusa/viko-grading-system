package com.viko.demo.controllers;

import com.viko.demo.dto.GroupDTO;
import com.viko.demo.models.Group;
import com.viko.demo.models.UserEntity;
import com.viko.demo.repository.GroupRepository;
import com.viko.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/groups")
public class GroupController {

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<String> createGroup(@RequestBody GroupDTO groupDTO) {
        Group group = new Group();
        group.setName(groupDTO.getName());

        groupRepository.save(group);
        return new ResponseEntity<>("Group created successfully", HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Group>> getAllGroups() {
        List<Group> groups = groupRepository.findAll();
        return new ResponseEntity<>(groups, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getGroupById(@PathVariable Long id) {
        Group group = groupRepository.findById(id).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }

        return new ResponseEntity<>(group, HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateGroup(@PathVariable Long id, @RequestBody GroupDTO groupDTO) {
        Group group = groupRepository.findById(id).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }

        group.setName(groupDTO.getName());
        groupRepository.save(group);

        return new ResponseEntity<>("Group updated successfully", HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteGroup(@PathVariable Long id) {
        if (!groupRepository.existsById(id)) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }

        groupRepository.deleteById(id);
        return new ResponseEntity<>("Group deleted successfully", HttpStatus.OK);
    }

    @PostMapping("/{groupId}/students/{studentId}")
    public ResponseEntity<String> addStudentToGroup(@PathVariable Long groupId, @PathVariable Long studentId) {
        Group group = groupRepository.findById(groupId).orElse(null);
        UserEntity student = userRepository.findById(studentId.intValue()).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }
        if (student == null) {
            return new ResponseEntity<>("Student not found", HttpStatus.NOT_FOUND);
        }

        if (!group.getStudents().contains(student)) {
            group.getStudents().add(student);
            groupRepository.save(group);
        }

        return new ResponseEntity<>("Student added to group", HttpStatus.OK);
    }

    @DeleteMapping("/{groupId}/students/{studentId}")
    public ResponseEntity<String> removeStudentFromGroup(@PathVariable Long groupId, @PathVariable Long studentId) {
        Group group = groupRepository.findById(groupId).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }

        group.getStudents().removeIf(student -> student.getId().equals(studentId));
        groupRepository.save(group);

        return new ResponseEntity<>("Student removed from group", HttpStatus.OK);
    }

    @GetMapping("/{groupId}/students")
    public ResponseEntity<?> getStudentsInGroup(@PathVariable Long groupId) {
        Group group = groupRepository.findById(groupId).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }

        return new ResponseEntity<>(group.getStudents(), HttpStatus.OK);
    }

    @PostMapping("/{groupId}/teachers/{teacherId}")
    public ResponseEntity<String> addTeacherToGroup(@PathVariable Long groupId, @PathVariable Long teacherId) {
        Group group = groupRepository.findById(groupId).orElse(null);
        UserEntity teacher = userRepository.findById(teacherId.intValue()).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }
        if (teacher == null) {
            return new ResponseEntity<>("Teacher not found", HttpStatus.NOT_FOUND);
        }

        if (!group.getTeachers().contains(teacher)) {
            group.getTeachers().add(teacher);
            groupRepository.save(group);
        }

        return new ResponseEntity<>("Teacher added to group", HttpStatus.OK);
    }

    @DeleteMapping("/{groupId}/teachers/{teacherId}")
    public ResponseEntity<String> removeTeacherFromGroup(@PathVariable Long groupId, @PathVariable Long teacherId) {
        Group group = groupRepository.findById(groupId).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }

        group.getTeachers().removeIf(teacher -> teacher.getId().equals(teacherId));
        groupRepository.save(group);

        return new ResponseEntity<>("Teacher removed from group", HttpStatus.OK);
    }

    @GetMapping("/{groupId}/teachers")
    public ResponseEntity<?> getTeachersInGroup(@PathVariable Long groupId) {
        Group group = groupRepository.findById(groupId).orElse(null);

        if (group == null) {
            return new ResponseEntity<>("Group not found", HttpStatus.NOT_FOUND);
        }

        return new ResponseEntity<>(group.getTeachers(), HttpStatus.OK);
    }
}